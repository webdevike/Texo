/**
 * Writes manifest.json: what an agent needs to compose a Texo page without guessing. Everything
 * comes from source: component props, types, allowed values and descriptions from @texo/ui's
 * TypeScript types (Mantine's JSDoc included); summaries, do/don't and examples from docs/*.docs.tsx
 * (example bodies copied verbatim with the imports and sample data they use); tokens and presets
 * from @texo/tokens. Run: `pnpm --filter @texo/manifest generate`.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';
import {
  TEXO_FONT_STACKS,
  TEXO_PRESET_DEFINITIONS,
  TEXO_TOKEN_DOCS,
  TEXO_TOKEN_VALUES,
} from '@texo/tokens';

import { TEXO_AGENT_RULES, TEXO_ALLOWED_IMPORTS, TEXO_NOT_DOCUMENTED } from './rules';

const here = dirname(new URL(import.meta.url).pathname);
const root = resolve(here, '..');
const uiDir = resolve(root, '../ui');
const docsDir = resolve(root, 'docs');
const uiIndex = join(uiDir, 'src/index.ts');
const docFiles = readdirSync(docsDir).filter((f) => f.endsWith('.docs.tsx')).sort().map((f) => join(docsDir, f));

const program = ts.createProgram([uiIndex, ...docFiles], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
  allowImportingTsExtensions: true,
  resolveJsonModule: true,
  types: [],
});
const checker = program.getTypeChecker();

// ---- exports of @texo/ui -------------------------------------------------------------------
const uiSource = program.getSourceFile(uiIndex)!;
const uiExports = new Map(
  checker.getExportsOfModule(checker.getSymbolAtLocation(uiSource)!).map((s) => [s.getName(), s] as const),
);
const resolveAlias = (s: ts.Symbol) => (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);

const SKIP_PROPS: Record<string, true> = { classNames: true, styles: true, vars: true, unstyled: true, attributes: true, mod: true, ref: true, key: true, renderRoot: true };
const firstSentence = (text: string) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  const end = flat.search(/(?<=[.!?])\s/);
  return (end > 0 ? flat.slice(0, end) : flat).slice(0, 220);
};
const typeText = (type: ts.Type, at: ts.Node) =>
  checker.typeToString(type, at, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);

/** Keep props a component declares itself (and Mantine's input wrapper props), not Box/style/DOM props. */
function ownProp(declaration: ts.Declaration | undefined) {
  if (!declaration) return false;
  const file = declaration.getSourceFile().fileName;
  if (file.includes('/@types/react/')) return false;
  if (file.includes('/@mantine/')) return !file.includes('/lib/core/');
  return file.includes('/packages/ui/src/');
}

interface ManifestProp {
  name: string;
  type: string;
  values?: (string | number | boolean)[];
  required?: true;
  default?: string;
  description?: string;
}

function propsOf(name: string): ManifestProp[] | undefined {
  const propsSymbol = uiExports.get(`${name}Props`);
  let type: ts.Type | undefined;
  let at: ts.Node = uiSource;
  if (propsSymbol) {
    const target = resolveAlias(propsSymbol);
    type = checker.getDeclaredTypeOfSymbol(target);
    at = target.declarations?.[0] ?? uiSource;
  } else {
    const symbol = uiExports.get(name);
    if (!symbol) return undefined;
    const target = resolveAlias(symbol);
    const declaration = target.valueDeclaration ?? target.declarations?.[0];
    if (!declaration) return undefined;
    const signature = checker.getTypeOfSymbolAtLocation(target, declaration).getCallSignatures()[0];
    const first = signature?.parameters[0];
    if (!first) return undefined;
    type = checker.getTypeOfSymbolAtLocation(first, declaration);
    at = declaration;
  }
  const props: ManifestProp[] = [];
  for (const prop of checker.getPropertiesOfType(type)) {
    const declaration = prop.declarations?.[0];
    if (SKIP_PROPS[prop.getName()] || prop.getName().startsWith('__') || !ownProp(declaration)) continue;
    const propType = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, declaration ?? at));
    // The written type (`ReactNode`, `TexoFormat`) reads better than the expanded one.
    const written = declaration && (ts.isPropertySignature(declaration) || ts.isPropertyDeclaration(declaration)) ? declaration.type?.getText() : undefined;
    const entry: ManifestProp = { name: prop.getName(), type: (written ?? typeText(propType, at)).replace(/\s+/g, ' ').slice(0, 200) };
    const members = propType.isUnion() ? propType.types : [propType];
    if (members.length > 1 && members.every((m) => m.isLiteral() || m.flags & ts.TypeFlags.BooleanLiteral)) {
      entry.values = members.map((m) =>
        m.isLiteral() ? (m.value as string | number) : checker.typeToString(m) === 'true',
      );
      if (entry.values.every((v) => typeof v === 'boolean')) delete entry.values;
    }
    if (!(prop.flags & ts.SymbolFlags.Optional)) entry.required = true;
    const description = firstSentence(ts.displayPartsToString(prop.getDocumentationComment(checker)));
    if (description) entry.description = description;
    const fallback = prop.getJsDocTags(checker).find((t) => t.name === 'default');
    if (fallback?.text) entry.default = ts.displayPartsToString(fallback.text).trim();
    props.push(entry);
  }
  return props.sort((a, b) => Number(!!b.required) - Number(!!a.required) || a.name.localeCompare(b.name));
}

function signatureOf(name: string) {
  const symbol = uiExports.get(name);
  if (!symbol) return undefined;
  const target = resolveAlias(symbol);
  const declaration = target.valueDeclaration ?? target.declarations?.[0];
  if (!declaration) return undefined;
  return typeText(checker.getTypeOfSymbolAtLocation(target, declaration), declaration).slice(0, 300);
}

// ---- docs files ----------------------------------------------------------------------------
interface ManifestExample {
  title: string;
  code: string;
}

const stringOf = (node: ts.Expression | undefined) =>
  node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : undefined;
const stringsOf = (node: ts.Expression | undefined) =>
  node && ts.isArrayLiteralExpression(node) ? node.elements.map((e) => stringOf(e)!).filter(Boolean) : undefined;
const prop = (object: ts.ObjectLiteralExpression, key: string) =>
  object.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && p.name.getText() === key)?.initializer;

function dedent(text: string) {
  const lines = text.split('\n');
  const indent = Math.min(...lines.slice(1).filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return [lines[0], ...lines.slice(1).map((l) => l.slice(Number.isFinite(indent) ? indent : 0))].join('\n');
}

/** Example source plus the imports and top-level sample data it uses, ready to paste into a page. */
function exampleCode(file: ts.SourceFile, fn: ts.Expression): string {
  const imports = new Map<string, Set<string>>();
  const locals: ts.Node[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node)) {
      const symbol = checker.getSymbolAtLocation(node);
      const declaration = symbol?.declarations?.[0];
      if (declaration && declaration.getSourceFile() === file) {
        if (ts.isImportSpecifier(declaration)) {
          const from = (declaration.parent.parent.parent.moduleSpecifier as ts.StringLiteral).text;
          if (from !== './define') {
            const names = imports.get(from) ?? new Set<string>();
            names.add(declaration.getText());
            imports.set(from, names);
          }
        } else if (ts.isVariableDeclaration(declaration) && ts.isSourceFile(declaration.parent.parent.parent)) {
          const statement = declaration.parent.parent;
          if (!locals.includes(statement)) {
            locals.push(statement);
            visit(statement);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(fn);
  const body = ts.isArrowFunction(fn) && !ts.isBlock(fn.body)
    ? `export default function Example() {\n  return ${dedent(fn.body.getText()).replace(/\n/g, '\n  ')};\n}`
    : ts.isArrowFunction(fn) && ts.isBlock(fn.body)
      ? `export default function Example() ${dedent(fn.body.getText())}`
      : fn.getText();
  const importLines = [...imports]
    .sort(([a], [b]) => (a === '@texo/ui' ? -1 : b === '@texo/ui' ? 1 : a.localeCompare(b)))
    .map(([from, names]) => `import { ${[...names].sort().join(', ')} } from '${from}';`);
  const data = locals.sort((a, b) => a.pos - b.pos).map((n) => n.getText());
  return [...importLines, '', ...(data.length ? [...data, ''] : []), body].join('\n');
}

interface ManifestEntry {
  name: string;
  kind: 'component' | 'hook' | 'function';
  import: '@texo/ui';
  category: string;
  summary: string;
  mantine?: string;
  props?: ManifestProp[];
  signature?: string;
  do?: string[];
  dont?: string[];
  examples: ManifestExample[];
}

const entries: ManifestEntry[] = [];
const problems: string[] = [];
for (const fileName of docFiles) {
  const file = program.getSourceFile(fileName)!;
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === 'defineDocs' && ts.isArrayLiteralExpression(node.arguments[0])) {
      for (const element of node.arguments[0].elements) {
        if (!ts.isObjectLiteralExpression(element)) continue;
        const name = stringOf(prop(element, 'name'))!;
        if (!uiExports.has(name)) problems.push(`${fileName}: ${name} is not exported by @texo/ui`);
        const examples = prop(element, 'examples');
        const kind = /^use[A-Z]/.test(name) ? 'hook' : /^[A-Z]/.test(name) ? 'component' : 'function';
        const mantineName = name.startsWith('Base') ? name.slice(4) : undefined;
        entries.push({
          name,
          kind,
          import: '@texo/ui',
          category: stringOf(prop(element, 'category'))!,
          summary: stringOf(prop(element, 'summary'))!,
          ...(mantineName ? { mantine: mantineName } : {}),
          ...(kind === 'component' ? { props: propsOf(name) ?? [] } : { signature: signatureOf(name) }),
          ...(stringsOf(prop(element, 'do'))?.length ? { do: stringsOf(prop(element, 'do')) } : {}),
          ...(stringsOf(prop(element, 'dont'))?.length ? { dont: stringsOf(prop(element, 'dont')) } : {}),
          examples:
            examples && ts.isObjectLiteralExpression(examples)
              ? examples.properties
                  .filter((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p))
                  .map((p) => ({ title: p.name.getText(), code: exampleCode(file, p.initializer) }))
              : [],
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
}

// ---- coverage --------------------------------------------------------------------------------
const documented = new Set(entries.map((e) => e.name));
const isComponentExport = (name: string) => /^(Base|Texo)[A-Z]/.test(name) && !!(resolveAlias(uiExports.get(name)!).flags & ts.SymbolFlags.Value);
const undocumented = [...uiExports.keys()].filter(
  (name) => isComponentExport(name) && !documented.has(name) && !TEXO_NOT_DOCUMENTED.includes(name),
);
const hooks = [...uiExports.keys()]
  .filter((name) => /^useBase[A-Z]/.test(name) && !documented.has(name))
  .sort()
  .map((name) => ({ name, import: '@texo/ui', signature: signatureOf(name) }));

/** Exported Texo types that documented props mention (`TexoTableViewColumn`, `TexoFormat`), so agents see their shape. */
function referencedTypes() {
  const out: Record<string, ManifestProp[] | string> = {};
  const pending = entries.flatMap((e) => [...(e.props ?? []).map((p) => p.type), e.signature ?? '']);
  while (pending.length) {
    for (const [name] of pending.pop()!.matchAll(/\bTexo[A-Z]\w*/g)) {
      if (name in out || documented.has(name) || !uiExports.has(name)) continue;
      const target = resolveAlias(uiExports.get(name)!);
      if (!(target.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias))) continue;
      const declaration = target.declarations![0]!;
      if (ts.isTypeAliasDeclaration(declaration) && !ts.isTypeLiteralNode(declaration.type)) {
        out[name] = declaration.type.getText().replace(/\s+/g, ' ');
        pending.push(out[name] as string);
        continue;
      }
      const props = checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(target)).map((p) => {
        const d = p.declarations?.[0];
        const written = d && ts.isPropertySignature(d) ? d.type?.getText() : undefined;
        const description = firstSentence(ts.displayPartsToString(p.getDocumentationComment(checker)));
        return {
          name: p.getName(),
          type: (written ?? typeText(checker.getTypeOfSymbolAtLocation(p, declaration), declaration)).replace(/\s+/g, ' '),
          ...(p.flags & ts.SymbolFlags.Optional ? {} : { required: true as const }),
          ...(description ? { description } : {}),
        };
      });
      out[name] = props;
      pending.push(...props.map((p) => p.type));
    }
  }
  return out;
}

const pkg = JSON.parse(readFileSync(join(uiDir, 'package.json'), 'utf8')) as { version: string };
const manifest = {
  $schema: 'https://github.com/webdevike/Texo/packages/manifest/README.md',
  name: '@texo/ui',
  version: pkg.version,
  about:
    'Texo is the component system an AI composes business app pages from. Read `rules` first, then pick components by category; examples are complete files.',
  rules: TEXO_AGENT_RULES,
  imports: TEXO_ALLOWED_IMPORTS,
  tokens: {
    about:
      'The only way to change how the app looks. A theme file is {"preset": ..., plus any tokens to override}. Layers merge by spreading. Raw colors, fonts or pixel values are refused.',
    tokens: Object.fromEntries(
      Object.entries(TEXO_TOKEN_VALUES).map(([key, values]) => [key, { description: TEXO_TOKEN_DOCS[key as keyof typeof TEXO_TOKEN_DOCS], values }]),
    ),
    presets: Object.fromEntries(
      Object.values(TEXO_PRESET_DEFINITIONS).map((p) => [p.name, { label: p.label, description: p.description, tokens: p.tokens }]),
    ),
    fonts: Object.fromEntries(Object.entries(TEXO_FONT_STACKS).map(([k, v]) => [k, v.label])),
    example: { preset: 'fun', primaryColor: 'orange', colorScheme: 'light' },
  },
  categories: [...new Set(entries.map((e) => e.category))],
  components: entries,
  types: referencedTypes(),
  hooks,
};

writeFileSync(join(root, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
const bytes = Buffer.byteLength(JSON.stringify(manifest));
console.log(
  `manifest.json: ${entries.length} documented exports, ${hooks.length} more hooks, ${Math.round(bytes / 1024)} KB (~${Math.round(bytes / 4 / 1000)}k tokens)`,
);
if (undocumented.length) console.log(`undocumented components (${undocumented.length}): ${undocumented.join(', ')}`);
if (process.argv.includes('--check') && undocumented.length) problems.push(`${undocumented.length} components have no docs`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
