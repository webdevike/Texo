// Page specs in a layer: `<Page>.spec` (a whole page, named in pages.json like a TSX page) and `<Page>.<slot>.spec`
// (blocks in a `TexoSpecSlot` of a page). Specs are data, not code: the build embeds them as strings after the spec
// gate (`checkSpec` from @texo/ui/spec) accepts them against what the user's role may read.
import { checkSpec, type SpecSchema, type SpecTarget } from '@texo/ui/spec';
import type { DataConfig } from './data';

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
