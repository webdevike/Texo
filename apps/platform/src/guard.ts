// Layer checks shared by the watcher and the build (build.ts adds the scan of compiled code; the Vite build is the
// authority). Users write only inside users/<id>/; base/ changes only by Promote or a dev commit. A layer's files are
// the pages its pages.json (merged over base/pages.json) names (each a `.tsx` or a page spec `.spec`), slot specs
// (`<Page>.<slot>.spec`), the Ask AI chat page, pages.json, theme.json and CONTEXT.md.
import ts from 'typescript';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTokens, type TexoTokens } from '@texo/tokens';
import { isUser, type TexoAppConfig } from './app';
import { assistantPage } from './assistant';
import { mergePages, pagesFile, parseManifest, type Page } from './pages';
import { specFile } from './spec';

export const mantineImports = [
  '@mantine/core',
  '@mantine/hooks',
  '@mantine/charts',
  '@mantine/dates',
  '@mantine/notifications',
  '@mantine/modals',
  '@mantine/spotlight',
  '@mantine/dropzone',
  '@mantine/carousel',
  '@mantine/form',
];
/** Data calls and the index of their query argument. */
const queryArg: Record<string, number> = {
  useRows: 1,
  fetchRows: 1,
  useSum: 2,
  fetchSum: 2,
};

function visit(node: ts.Node, fn: (n: ts.Node) => void) {
  fn(node);
  ts.forEachChild(node, (child) => visit(child, fn));
}
const calleeName = (call: ts.CallExpression) =>
  ts.isIdentifier(call.expression)
    ? call.expression.text
    : ts.isPropertyAccessExpression(call.expression)
      ? call.expression.name.text
      : '';
/** An identifier read as a value (not a property name or a declaration's own name). */
function isValueRef(id: ts.Identifier) {
  const p = id.parent;
  if (ts.isPropertyAccessExpression(p) && p.name === id) return false;
  if (
    (ts.isPropertyAssignment(p) ||
      ts.isBindingElement(p) ||
      ts.isVariableDeclaration(p) ||
      ts.isParameter(p)) &&
    p.name === id
  )
    return false;
  return !ts.isJsxAttribute(p);
}
function bindingNames(name: ts.BindingName): string[] {
  if (ts.isIdentifier(name)) return [name.text];
  return name.elements.flatMap((e) =>
    ts.isBindingElement(e) ? bindingNames(e.name) : [],
  );
}
const stringText = (n: ts.Node) =>
  ts.isStringLiteralLike(n) ||
  ts.isTemplateHead(n) ||
  ts.isTemplateMiddle(n) ||
  ts.isTemplateTail(n) ||
  ts.isJsxText(n)
    ? n.text
    : null;

/** Pending layer files, path -> source (null = deleted), seen over the files on disk. */
export type Files = Record<string, string | null>;

export interface Guard {
  app: TexoAppConfig;
  /** Import specifiers a layer page may use. */
  allowedImports: string[];
  /** `base` or `users/<id>` */
  layerDir(layer: string): string;
  /** The pages a layer shows (base/pages.json merged with the layer's), each `.tsx` or `.spec` in the layer or base/. */
  pages(layer: string, pending?: Files): Page[];
  /** Every file a layer may contain: its pages (`.tsx` and `.spec`), its slot specs, the Ask AI chat page, pages.json, theme.json and CONTEXT.md. */
  layerFiles(layer: string, pending?: Files): string[];
  /** A regex source matching every path a change to the layer may name (any page name: new pages are allowed). */
  pathPattern(layer: string): string;
  /** Throws unless every path is one of the layer's files (with `pending` applied) or a page file it deletes. */
  checkPaths(paths: string[], layer: string, pending?: Files): void;
  /** Parses a theme file as Texo tokens; throws with parseTokens' messages. */
  checkTheme(path: string, source: string): TexoTokens;
  /** Throws on a refused page, pages.json or theme; returns the source. */
  checkSource(path: string, source: string): string;
  /** Problems that let a page on a route with parameters read rows outside the viewer's scope; empty = scoped. */
  checkScoped(source: string): string[];
  /** Problems that keep a page from being the team default; empty = viewer-neutral. */
  checkViewerNeutral(source: string, author: string): string[];
}

/** The object literal a query argument is (inline, or a const in the file), else null. */
function queryObject(arg: ts.Expression, decls: ts.VariableDeclaration[]) {
  if (ts.isObjectLiteralExpression(arg)) return arg;
  const d = ts.isIdentifier(arg)
    ? decls.find((d) => ts.isIdentifier(d.name) && d.name.text === arg.text)
    : undefined;
  return d?.initializer && ts.isObjectLiteralExpression(d.initializer)
    ? d.initializer
    : null;
}
function parsePage(source: string) {
  const file = ts.createSourceFile(
    'page.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const decls: ts.VariableDeclaration[] = [];
  visit(file, (n) => {
    if (ts.isVariableDeclaration(n) && n.initializer) decls.push(n);
  });
  return {
    file,
    decls,
    line: (n: ts.Node) =>
      file.getLineAndCharacterOfPosition(n.getStart(file)).line + 1,
  };
}

/** `root`: the app directory the layer paths are relative to (default: cwd, as in the build and the watcher). */
export function createGuard(app: TexoAppConfig, root = process.cwd()): Guard {
  const allowedImports = [
    ...mantineImports,
    '@texo/ui',
    '@texo/ai-elements',
    '@texo/markdown',
    '@tabler/icons-react',
    app.apiModule,
  ];
  const layerDir = (layer: string) =>
    layer === 'base' ? 'base' : 'users/' + layer;
  const fileOf = (path: string, pending?: Files) =>
    pending && Object.hasOwn(pending, path)
      ? pending[path]!
      : existsSync(join(root, path))
        ? readFileSync(join(root, path), 'utf8')
        : null;

  function pages(layer: string, pending?: Files) {
    if (layer !== 'base' && !isUser(app, layer))
      throw Error('Unknown layer ' + layer);
    const dir = layerDir(layer),
      where = `${dir}/${pagesFile}`;
    const baseSource = fileOf(`base/${pagesFile}`, pending);
    if (baseSource === null)
      throw Error(`Layer guard: base/${pagesFile} is missing`);
    const base = parseManifest(baseSource, `base/${pagesFile}`, true);
    const own = layer === 'base' ? null : fileOf(where, pending);
    const merged = mergePages(
      base,
      own === null ? [] : parseManifest(own, where, false),
      where,
    );
    for (const p of merged)
      if (
        [dir, 'base'].every(
          (d) =>
            fileOf(`${d}/${p.file}.tsx`, pending) === null &&
            fileOf(`${d}/${p.file}.spec`, pending) === null,
        )
      )
        throw Error(
          `Layer guard: ${where}: page "${p.file}" has no ${p.file}.tsx or ${p.file}.spec in ${dir}/${layer === 'base' ? '' : ' or base/'}`,
        );
    return merged;
  }
  /** The slot specs a layer holds (on disk, with `pending` applied). */
  function slotSpecs(layer: string, pending?: Files) {
    const dir = layerDir(layer);
    const onDisk = existsSync(join(root, dir))
      ? readdirSync(join(root, dir)).map((f) => `${dir}/${f}`)
      : [];
    return [...new Set([...onDisk, ...Object.keys(pending ?? {})])].filter(
      (f) =>
        f.startsWith(dir + '/') &&
        !!specFile(f.slice(dir.length + 1))?.slot &&
        fileOf(f, pending) !== null,
    );
  }
  function layerFiles(layer: string, pending?: Files) {
    const dir = layerDir(layer);
    const own = pages(layer, pending).map((p) => p.file);
    return [...own, assistantPage]
      .map((p) => `${dir}/${p}.tsx`)
      .concat(
        own.map((p) => `${dir}/${p}.spec`),
        slotSpecs(layer, pending),
        `${dir}/${pagesFile}`,
        `${dir}/theme.json`,
        `${dir}/CONTEXT.md`,
      );
  }
  const escapedDir = (layer: string) =>
    layerDir(layer).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pageName = '[A-Z][A-Za-z0-9]{0,39}';
  const specName = `${pageName}(?:\\.[a-z][a-z0-9-]{0,39})?\\.spec`;
  const pathPattern = (layer: string) =>
    `^${escapedDir(layer)}/(?:pages\\.json|theme\\.json|CONTEXT\\.md|${pageName}\\.tsx|${specName})$`;
  function checkPaths(paths: string[], layer: string, pending?: Files) {
    const allowed = layerFiles(layer, pending);
    const pageFile = new RegExp(
      `^${escapedDir(layer)}/(?:${pageName}\\.tsx|${specName})$`,
    );
    const bad = paths.filter(
      (p) =>
        !allowed.includes(p) &&
        !(pageFile.test(p) && fileOf(p, pending) === null),
    );
    if (!paths.length || bad.length)
      throw Error(
        `Layer guard: refused diff outside ${layerDir(layer)}/: ${bad.join(', ') || 'empty'}`,
      );
  }
  /**
   * Module specifiers from the syntax tree (imports, re-exports, `import('x')` types) must be allowlisted; dynamic
   * `import()`, `import.meta`, `require()` and `import x = require()` are refused. Words in strings and JSX text are
   * copy, not imports.
   */
  function checkImports(source: string) {
    const dynamic = Error(
      'Layer guard: dynamic import, import.meta and require are not allowed',
    );
    visit(parsePage(source).file, (n) => {
      const spec =
        (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
        n.moduleSpecifier
          ? n.moduleSpecifier
          : ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument)
            ? n.argument.literal
            : undefined;
      if (spec) {
        const name = ts.isStringLiteral(spec) ? spec.text : spec.getText();
        if (!allowedImports.includes(name))
          throw Error(`Layer guard: import "${name}" is not allowed`);
      }
      if (
        ts.isImportEqualsDeclaration(n) ||
        (ts.isMetaProperty(n) &&
          n.keywordToken === ts.SyntaxKind.ImportKeyword) ||
        (ts.isCallExpression(n) &&
          (n.expression.kind === ts.SyntaxKind.ImportKeyword ||
            (ts.isIdentifier(n.expression) && n.expression.text === 'require')))
      )
        throw dynamic;
    });
  }
  /** A theme file must be Texo tokens; the error lists what parseTokens refused. */
  function checkTheme(path: string, source: string): TexoTokens {
    let json: unknown;
    try {
      json = JSON.parse(source);
    } catch {
      throw Error(`Layer guard: ${path} is not valid JSON`);
    }
    const result = parseTokens(json);
    if (!result.ok)
      throw Error(`Layer guard: ${path}: ${result.errors.join(' ')}`);
    return result.tokens;
  }
  function checkSource(path: string, source: string) {
    if (source.length > 60000) throw Error('Layer guard: file over 60 kB');
    if (path.endsWith('/' + pagesFile)) {
      parseManifest(source, path, path.startsWith('base/'));
      return source;
    }
    if (path.endsWith('.json')) {
      checkTheme(path, source);
      return source;
    }
    if (!path.endsWith('.tsx')) return source;
    if (!/export default function \w+\s*\(/.test(source))
      throw Error(`Layer guard: ${path} needs export default function`);
    checkImports(source);
    // Lowercase only: in JSX `<Link>` is a component, `<link>` the HTML tag.
    if (
      /dangerouslySetInnerHTML|<\s*(script|iframe|object|embed|link|meta|base)\b/.test(
        source,
      )
    )
      throw Error(
        'Layer guard: raw HTML injection and script/frame tags are not allowed',
      );
    return source;
  }

  /**
   * A page on a route with parameters (`/orders/:id`) takes its ids from the URL, which anyone can type, so it reads
   * only in the viewer's scope: `useRow`/`fetchRow` (always scoped) or a list or sum query with `mine: true`.
   */
  function checkScoped(source: string): string[] {
    const { file, decls, line } = parsePage(source);
    const problems: string[] = [];
    visit(file, (n) => {
      if (!ts.isCallExpression(n) || !Object.hasOwn(queryArg, calleeName(n)))
        return;
      const arg = n.arguments[queryArg[calleeName(n)]!];
      const object = arg && queryObject(arg, decls);
      const mine = object?.properties.some(
        (p) =>
          ts.isPropertyAssignment(p) &&
          p.name.getText(file) === 'mine' &&
          p.initializer.kind === ts.SyntaxKind.TrueKeyword,
      );
      if (!mine)
        problems.push(
          `line ${line(n)}: ${calleeName(n)}(${n.arguments[0]?.getText(file) ?? ''}, …) needs {mine: true}: a page with a URL parameter reads only the viewer's rows (useRow is scoped already)`,
        );
    });
    return problems;
  }

  /**
   * Whether a page shows each viewer their own data, so it can be the team default. Problems (empty = neutral):
   * a data query (useRows/useSum/fetchRows/fetchSum) filtering on a value derived from useMe() (directly or through
   * consts) or on any user's name or id, and the author's name written into the page.
   */
  function checkViewerNeutral(source: string, author: string): string[] {
    const { file, decls, line } = parsePage(source);
    const userWords = new Set(
      Object.entries(app.users).flatMap(([id, u]) => [
        id.toLowerCase(),
        u.name.toLowerCase(),
      ]),
    );
    const tainted = new Map<string, string>(); // const name -> where its value comes from
    /**
     * Why `n` depends on the signed-in user, or null. Rows a data call returns are not followed: a filtered call is
     * reported at the call itself.
     */
    function taint(n: ts.Node): string | null {
      if (ts.isCallExpression(n) && calleeName(n) === 'useMe') return 'useMe()';
      if (ts.isCallExpression(n) && Object.hasOwn(queryArg, calleeName(n)))
        return null;
      if (
        ts.isStringLiteralLike(n) &&
        userWords.has(n.text.trim().toLowerCase())
      )
        return `the user name ${JSON.stringify(n.text)}`;
      if (ts.isIdentifier(n) && tainted.has(n.text) && isValueRef(n))
        return tainted.get(n.text)!;
      return ts.forEachChild(n, taint) ?? null;
    }
    for (let changed = true; changed; ) {
      changed = false;
      for (const d of decls) {
        const why = taint(d.initializer!);
        if (!why) continue;
        for (const name of bindingNames(d.name))
          if (!tainted.has(name)) {
            tainted.set(name, why);
            changed = true;
          }
      }
    }

    const problems: string[] = [];
    visit(file, (n) => {
      if (!ts.isCallExpression(n) || !Object.hasOwn(queryArg, calleeName(n)))
        return;
      const arg = n.arguments[queryArg[calleeName(n)]!];
      if (!arg) return;
      const call = `${calleeName(n)}(${n.arguments[0]?.getText(file) ?? ''}, …)`;
      const object = queryObject(arg, decls);
      const parts = object
        ? object.properties.map((p) => ({
            key:
              p.name && !ts.isComputedPropertyName(p.name)
                ? p.name.getText(file)
                : '...',
            value: ts.isPropertyAssignment(p)
              ? p.initializer
              : ts.isShorthandPropertyAssignment(p)
                ? p.name
                : ts.isSpreadAssignment(p)
                  ? p.expression
                  : p,
          }))
        : [{ key: 'query', value: arg as ts.Node }];
      for (const { key, value } of parts) {
        const why = taint(value);
        if (why)
          problems.push(
            `line ${line(value)}: ${call} filters "${key}" by the signed-in user (from ${why}); use {mine: true} so each viewer gets their own scope`,
          );
      }
    });

    const name = app.users[author]?.name ?? author;
    const word = new RegExp(
      `\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
    );
    visit(file, (n) => {
      const text = stringText(n);
      if (
        text !== null &&
        (word.test(text) || text.trim().toLowerCase() === author.toLowerCase())
      )
        problems.push(
          `line ${line(n)}: the author's name "${name}" is written into the page; describe the viewer with useMe() (me.scopeLabel) instead`,
        );
    });
    return problems;
  }

  return {
    app,
    allowedImports,
    layerDir,
    pages,
    layerFiles,
    pathPattern,
    checkPaths,
    checkTheme,
    checkSource,
    checkScoped,
    checkViewerNeutral,
  };
}
