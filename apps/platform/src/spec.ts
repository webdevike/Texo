// Page specs in a layer: `<Page>.spec` (a whole page, named in pages.json like a TSX page) and `<Page>.<slot>.spec`
// (blocks in a `TexoSpecSlot` of a page). Specs are data, not code: the build embeds them as strings after the spec
// gate (`checkSpec` from @texo/ui/spec) accepts them against what the user's role may read.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import {
  checkSpec,
  texoSpecPrompt,
  type SpecSchema,
  type SpecTarget,
} from '@texo/ui/spec';
import type { TexoAppConfig } from './app';
import type { DataConfig } from './data';
import type { Files, Guard } from './guard';
import { hasParams, pagesFile, type PageEntry } from './pages';

/** `Overview.spec` -> {page: 'Overview'}, `Overview.after-chart.spec` -> {page: 'Overview', slot: 'after-chart'}. */
export function specFile(name: string): { page: string; slot?: string } | null {
  const m =
    /^([A-Z][A-Za-z0-9]{0,39})(?:\.([a-z][a-z0-9-]{0,39}))?\.spec$/.exec(name);
  return m ? { page: m[1]!, ...(m[2] ? { slot: m[2] } : {}) } : null;
}

/** The tables and fields a role may read: every field, computed fields as numbers, and `id`; none without `read`. */
export function specSchema(data: DataConfig, role: string): SpecSchema {
  if (!data.roles[role]?.includes('read')) return { tables: {} };
  return {
    tables: Object.fromEntries(
      Object.entries(data.tables).map(([name, t]) => [
        name,
        {
          id: 'number',
          ...Object.fromEntries(
            Object.entries(t.fields).map(([f, c]) => [f, c.type]),
          ),
          ...Object.fromEntries(
            Object.keys(t.computed ?? {}).map((f) => [f, 'number']),
          ),
        },
      ]),
    ),
  };
}

/**
 * The slots a page's source declares and the params each exposes:
 * `<TexoSpecSlot name="after-chart" params={{ range: days }} />` -> {'after-chart': ['range']}.
 */
export function pageSlots(source: string): Record<string, string[]> {
  const slots: Record<string, string[]> = {};
  for (const m of source.matchAll(/<TexoSpecSlot\b([^>]*?)\/>/g)) {
    const attrs = m[1]!;
    const name = /\bname="([a-z][a-z0-9-]{0,39})"/.exec(attrs)?.[1];
    if (!name) continue;
    const params = /\bparams=\{\{([^}]*)\}\}/.exec(attrs)?.[1] ?? '';
    slots[name] = [
      ...params.matchAll(/(?:^|,)\s*([A-Za-z_]\w*)\s*(?=[:,]|$)/g),
    ].map((p) => p[1]!);
  }
  return slots;
}

/** A spec answer the gate refused (the builder falls back to code), or `NEEDS_CODE` (`issues` empty) and why. */
export class SpecRefused extends Error {
  constructor(
    readonly issues: string[],
    why = '',
  ) {
    super(
      issues.length
        ? 'Spec gate: ' + issues.join('; ')
        : `The ask needs code (NEEDS_CODE${why && ': ' + why})`,
    );
  }
}

const read = (path: string) => readFileSync(path, 'utf8');
/** The page module a layer shows for `file`: its own, else base/'s (a page spec before a .tsx). */
function pageModule(guard: Guard, user: string, file: string, pending: Files) {
  for (const dir of [guard.layerDir(user), 'base'])
    for (const ext of ['.spec', '.tsx']) {
      const path = `${dir}/${file}${ext}`;
      const source = Object.hasOwn(pending, path)
        ? pending[path]
        : existsSync(path)
          ? read(path)
          : null;
      if (source !== null && source !== undefined) return { path, source };
    }
  return null;
}
/** The specs a layer holds (own and base), path -> program, with `pending` (a draft) applied. */
function layerSpecs(guard: Guard, user: string, pending: Files) {
  const out: Record<string, string> = {};
  for (const dir of ['base', guard.layerDir(user)]) {
    const names = new Set([
      ...(existsSync(dir) ? readdirSync(dir) : []),
      ...Object.keys(pending)
        .filter((p) => p.startsWith(dir + '/'))
        .map((p) => p.slice(dir.length + 1)),
    ]);
    for (const name of names) {
      const path = `${dir}/${name}`;
      const source = Object.hasOwn(pending, path)
        ? pending[path]
        : existsSync(path)
          ? read(path)
          : null;
      if (specFile(name) && source) out[path] = source;
    }
  }
  return out;
}
/**
 * Where each slot of a page source sits among its sections, for the builder: `{'after-chart': ' (after "Needs
 * attention", before "Suppliers")'}`; '' on a page without sections.
 */
function slotPlaces(source: string) {
  const marks = [
    ...source.matchAll(
      /<TexoSpecSlot\b[^>]*?\bname="([^"]+)"[^>]*?\/>|<TexoSection\b[^>]*?\btitle="([^"]+)"/g,
    ),
  ];
  const places: Record<string, string> = {};
  marks.forEach((m, i) => {
    if (!m[1]) return;
    const before = marks.slice(0, i).findLast((x) => x[2])?.[2];
    const after = marks.slice(i + 1).find((x) => x[2])?.[2];
    places[m[1]] =
      before || after
        ? ` (${[
            before ? `after "${before}"` : 'at the top',
            after ? `before "${after}"` : 'at the bottom',
          ].join(', ')})`
        : '';
  });
  return places;
}

/** What a user's pages offer specs: page file -> slots -> params (whole-page specs have none). */
function specPages(guard: Guard, user: string, pending: Files = {}) {
  const pages: Record<string, Record<string, string[]>> = {};
  for (const p of guard.pages(user, pending)) {
    const m = pageModule(guard, user, p.file, pending);
    if (m?.path.endsWith('.tsx')) {
      const slots = pageSlots(m.source);
      if (Object.keys(slots).length) pages[p.file] = slots;
    }
  }
  return pages;
}

/**
 * The builder's spec input: the spec language (vocabulary, rules, examples), the app's CONTEXT.md, the tables the
 * user's role reads, the pages with their slots and params, the specs the user already has, and the ask. Small:
 * no page source.
 */
export function specInput(
  app: TexoAppConfig,
  guard: Guard,
  data: DataConfig,
  user: string,
  prompt: string,
  pending: Files = {},
) {
  const schema = specSchema(data, app.users[user]!.role);
  const tables = Object.entries(schema.tables)
    .map(
      ([t, fields]) =>
        `${t}: ${Object.entries(fields)
          .map(([f, type]) => `${f} (${type})`)
          .join(', ')}`,
    )
    .join('\n');
  const slotsOf = specPages(guard, user, pending);
  const pages = guard
    .pages(user, pending)
    .map((p) => {
      const slots = slotsOf[p.file];
      const places = slots
        ? slotPlaces(pageModule(guard, user, p.file, pending)!.source)
        : {};
      return `${p.file} (${p.path}, "${p.title}")${
        slots
          ? ': slots ' +
            Object.entries(slots)
              .map(
                ([s, params]) =>
                  `"${s}"${places[s]}${params.length ? ` with ${params.map((x) => '$' + x).join(', ')}` : ''}`,
              )
              .join(', ')
          : ''
      }`;
    })
    .join('\n');
  const specs = Object.entries(layerSpecs(guard, user, pending))
    .map(([path, src]) => `--- ${path}\n${src.trim()}`)
    .join('\n');
  const { name, title, role, scopeLabel } = app.users[user]!;
  return [
    texoSpecPrompt(),
    '## The app',
    read('base/CONTEXT.md').trim(),
    '## Tables the user can read (field (type)); every read is already limited to their scope',
    tables,
    '## Pages (file, path, title) and the slots where blocks can go',
    pages,
    specs
      ? '## Specs the user has now (to change one, return its whole program again with the same root: the same Page title, or the same Blocks page and slot; a slot holds one program, so keep the blocks that should stay)\n' +
        specs
      : '',
    `## Signed-in user\n${JSON.stringify({ name, title, role, scopeLabel })}`,
    '## Choose',
    'Blocks on an existing page: root = Blocks(page file, slot, [...]) into the slot that fits the ask; when no slot sits exactly where the ask places them, use the nearest one (placement alone is never a reason for NEEDS_CODE). Blocks for several slots: one program per slot, one after the other, each from its own root = Blocks(...) line. A new page: root = Page(title, [...]). A Page with the exact title of an existing page replaces that page for this user and shows only what the spec draws: for a page that is not one of the specs above, its charts, search and filters are lost, so replace it only when the ask wants a new page in its place; to narrow, filter or tweak what such a page shows, answer NEEDS_CODE. Answer NEEDS_CODE if none of these can do it.',
    `## Ask\n${JSON.stringify(prompt)}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** The program in an answer (also one still arriving): inside a markdown fence if any, from `root =` on. */
function specProgram(answer: string) {
  const fenced = /```[a-z-]*\n([\s\S]*?)(?:```|$)/.exec(answer)?.[1] ?? answer;
  const root = fenced.search(/^\s*root\s*=/m);
  return (root > 0 ? fenced.slice(root) : fenced).trim();
}

/** The programs of an answer, one per `root =` line (Blocks for several slots); the first while one arrives. */
export const specPrograms = (answer: string) =>
  specProgram(answer)
    .split(/^(?=[ \t]*root\s*=)/m)
    .map((p) => p.trim())
    .filter(Boolean);

const fileOfTitle = (title: string) =>
  title
    .replace(/[^A-Za-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join('')
    .replace(/^[^A-Z]+/, '')
    .slice(0, 40) || 'Page';

/**
 * The layer files a spec answer writes, after the spec gate: a slot spec `<Page>.<slot>.spec`, or a page spec
 * `<File>.spec` (the page with the same title is replaced, the layer's own .tsx of it removed; a new one gets a
 * pages.json entry).
 * Throws SpecRefused (NEEDS_CODE, or the gate's issues).
 */
export function specFiles(
  app: TexoAppConfig,
  guard: Guard,
  data: DataConfig,
  user: string,
  answer: string,
  pending: Files = {},
): Files {
  const program = specProgram(answer);
  const needsCode = /^NEEDS_CODE\b:?\s*(.*)/.exec(program);
  if (needsCode || !program) throw new SpecRefused([], needsCode?.[1]);
  const programs = specPrograms(program);
  if (programs.length > 1) {
    // Blocks for several slots, each checked on its own.
    if (programs.some((p) => !/^root\s*=\s*Blocks\(/.test(p)))
      throw new SpecRefused([
        'Several programs in one answer are each root = Blocks(page, slot, […])',
      ]);
    const files: Files = {};
    for (const p of programs)
      Object.assign(files, specFiles(app, guard, data, user, p, pending));
    if (Object.keys(files).length < programs.length)
      throw new SpecRefused(['One program per slot']);
    return files;
  }
  const dir = guard.layerDir(user);
  const schema = {
    ...specSchema(data, app.users[user]!.role),
    routes: guard.pages(user, pending).map((p) => p.path),
  };
  const slots = specPages(guard, user, pending);
  const blocks = /^\s*root\s*=\s*Blocks\(\s*"([^"]*)"\s*,\s*"([^"]*)"/m.exec(
    program,
  );
  if (blocks) {
    const issues = checkSpec(program, schema, { kind: 'blocks', pages: slots });
    if (issues.length) throw new SpecRefused(issues);
    return { [`${dir}/${blocks[1]}.${blocks[2]}.spec`]: program + '\n' };
  }
  const issues = checkSpec(program, schema, { kind: 'page' });
  if (issues.length) throw new SpecRefused(issues);
  const title = /^\s*root\s*=\s*Page\(\s*"([^"]*)"/m.exec(program)?.[1] ?? '';
  const pages = guard.pages(user, pending);
  // A page with the same title is replaced (a spec page revised, or a code page becoming a spec in this layer).
  const same = pages.find((p) => p.title === title && !hasParams(p.path));
  if (same) {
    const own = `${dir}/${same.file}.tsx`;
    const ownCode = Object.hasOwn(pending, own)
      ? pending[own] !== null
      : existsSync(own);
    return {
      [`${dir}/${same.file}.spec`]: program + '\n',
      ...(ownCode ? { [own]: null } : {}),
    };
  }
  let file = fileOfTitle(title);
  for (let n = 2; pages.some((p) => p.file === file); n++)
    file = fileOfTitle(title) + n;
  const ownPath = `${dir}/${pagesFile}`;
  const own = Object.hasOwn(pending, ownPath)
    ? pending[ownPath]
    : existsSync(ownPath)
      ? read(ownPath)
      : null;
  const entries = own ? (JSON.parse(own) as PageEntry[]) : [];
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'page';
  let path = '/' + slug;
  for (let n = 2; pages.some((p) => p.path === path); n++)
    path = `/${slug}-${n}`;
  const files: Files = {
    [`${dir}/${file}.spec`]: program + '\n',
    [ownPath]:
      JSON.stringify([...entries, { path, file, title }], null, 2) + '\n',
  };
  guard.pages(user, { ...pending, ...files }); // the new entry must merge cleanly
  return files;
}

/** The spec gate for one layer file; throws with every issue, or returns the source. */
export function checkSpecFile(
  path: string,
  source: string,
  schema: SpecSchema,
  pages: Record<string, Record<string, string[]>>,
): string {
  const file = specFile(path.slice(path.lastIndexOf('/') + 1));
  if (!file) throw Error(`Spec gate: ${path} is not a page or slot spec name`);
  const target: SpecTarget = file.slot
    ? { kind: 'blocks', pages }
    : { kind: 'page' };
  const issues = checkSpec(source, schema, target);
  if (file.slot && !issues.length) {
    const head = /root\s*=\s*Blocks\(\s*"([^"]*)"\s*,\s*"([^"]*)"/.exec(source);
    if (head?.[1] !== file.page || head[2] !== file.slot)
      issues.push(
        `${path} must hold Blocks("${file.page}", "${file.slot}", …)`,
      );
  }
  if (issues.length) throw Error(`Spec gate: ${path}: ${issues.join('; ')}`);
  return source;
}
