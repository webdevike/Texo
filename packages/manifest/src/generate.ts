/**
 * Writes manifest.json: what an agent needs to compose a Texo page without guessing. Everything
 * comes from source: component props, types, allowed values and descriptions from @texo/ui's
 * TypeScript types (Mantine's JSDoc included); summaries, do/don't and examples from docs/*.docs.tsx
 * (example bodies copied verbatim with the imports and sample data they use); tokens and presets
 * from @texo/tokens. Run: `pnpm --filter @texo/manifest generate`.
 */
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';
import { TEXO_PRESET_DEFINITIONS, TEXO_TOKEN_VALUES } from '@texo/tokens';

import {
  TEXO_AGENT_RULES,
  TEXO_ALLOWED_IMPORTS,
  TEXO_NOT_DOCUMENTED,
} from './rules';

const here = dirname(new URL(import.meta.url).pathname);
const root = resolve(here, '..');
const uiDir = resolve(root, '../ui');
const docsDir = resolve(root, 'docs');
const uiIndex = join(uiDir, 'src/index.ts');
/** Packages whose exports the manifest documents: `@texo/ui` and the AI packages agents import beside it. */
const packageIndexes = {
  '@texo/ui': uiIndex,
  '@texo/ai-elements': resolve(root, '../ai-elements/src/index.ts'),
  '@texo/markdown': resolve(root, '../markdown/src/index.ts'),
};
// The AI packages' docs go last: the checker orders a literal union by first use, so reading them
// first would reorder the unions in @texo/ui's entries ("5 | 2 | 3") for no change of their own.
const docFiles = readdirSync(docsDir)
  .filter((f) => f.endsWith('.docs.tsx'))
  .sort(
    (a, b) =>
      Number(a.startsWith('ai-')) - Number(b.startsWith('ai-')) ||
      a.localeCompare(b),
  )
  .map((f) => join(docsDir, f));

const program = ts.createProgram(
  [...Object.values(packageIndexes), ...docFiles],
  {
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
  },
);
const checker = program.getTypeChecker();

// ---- exports of @texo/ui and the AI packages -------------------------------------------------
const uiSource = program.getSourceFile(uiIndex)!;
/** Export name -> the package an agent imports it from. */
const packageOf = new Map<string, string>();
const uiExports = new Map(
  Object.entries(packageIndexes).flatMap(([pkg, index]) =>
    checker
      .getExportsOfModule(
        checker.getSymbolAtLocation(program.getSourceFile(index)!)!,
      )
      .map((s) => {
        if (!packageOf.has(s.getName())) packageOf.set(s.getName(), pkg);
        return [s.getName(), s] as const;
      }),
  ),
);
/** Source of a package Texo writes (its own props carry descriptions), not Mantine's. */
const TEXO_SOURCE = /\/packages\/(ui|ai-elements|markdown)\/src\//;
const resolveAlias = (s: ts.Symbol) =>
  s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;

const SKIP_PROPS: Record<string, true> = {
  classNames: true,
  styles: true,
  vars: true,
  unstyled: true,
  attributes: true,
  mod: true,
  ref: true,
  key: true,
  renderRoot: true,
  autoContrast: true,
  inputContainer: true,
  inputWrapperOrder: true,
  inputSize: true,
  withErrorStyles: true,
  withSuccessStyles: true,
  success: true,
  zIndex: true,
  keepMounted: true,
  ariaLabels: true,
  nextIcon: true,
  previousIcon: true,
  nextLabel: true,
  previousLabel: true,
};
/**
 * Mantine plumbing an agent never needs: pass-through props objects for inner parts (`labelProps`),
 * section sizing, per-cell getters (`getDayProps`) and calendar label formats.
 */
const NOISE_PROP =
  /^(data-|get[A-Z])|Props$|PointerEvents$|SectionWidth$|LabelFormat$|ListFormat$/;
/** Input wrapper props every Mantine input shares: listed once in `inputProps`, not on each input. */
const INPUT_PROPS = [
  'label',
  'description',
  'error',
  'required',
  'withAsterisk',
  'leftSection',
  'rightSection',
  'disabled',
  'size',
  'radius',
];
const firstSentence = (text: string) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  const end = flat.search(/(?<=[.!?])\s/);
  return (end > 0 ? flat.slice(0, end) : flat).slice(0, 220);
};
const typeText = (type: ts.Type, at: ts.Node) =>
  checker.typeToString(
    type,
    at,
    ts.TypeFormatFlags.NoTruncation |
      ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
  );

/** Keep props a component declares itself (and Mantine's input wrapper props), not Box/style/DOM props. */
function ownProp(declaration: ts.Declaration | undefined) {
  if (!declaration) return false;
  const file = declaration.getSourceFile().fileName;
  if (file.includes('/@types/react/')) return false;
  if (file.includes('/@mantine/')) return !file.includes('/lib/core/');
  return TEXO_SOURCE.test(file);
}

/** Prop name -> one line: `type-or-values[ = default][ (required)][ - description]`. */
type ManifestProps = Record<string, string>;

/**
 * Props of a component as agents read them. Mantine's own props carry type, values and default
 * (agents know Mantine); props Texo declares also carry their description.
 */
function propsOf(name: string): ManifestProps | undefined {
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
    const signature = checker
      .getTypeOfSymbolAtLocation(target, declaration)
      .getCallSignatures()[0];
    const first = signature?.parameters[0];
    if (!first) return undefined;
    type = checker.getTypeOfSymbolAtLocation(first, declaration);
    at = declaration;
  }
  const props: [name: string, line: string, required: boolean][] = [];
  for (const prop of checker.getPropertiesOfType(type)) {
    const declaration = prop.declarations?.[0];
    const name = prop.getName();
    if (SKIP_PROPS[name] || name.startsWith('__') || !ownProp(declaration))
      continue;
    const texoOwned =
      !!declaration && TEXO_SOURCE.test(declaration.getSourceFile().fileName);
    // Texo's own composites keep every prop they declare; Mantine's lose the plumbing.
    if (NOISE_PROP.test(name) && !texoOwned) continue;
    const propType = checker.getNonNullableType(
      checker.getTypeOfSymbolAtLocation(prop, declaration ?? at),
    );
    // The written type (`ReactNode`, `TexoFormat`) reads better than the expanded one.
    const written =
      declaration &&
      (ts.isPropertySignature(declaration) ||
        ts.isPropertyDeclaration(declaration))
        ? declaration.type?.getText()
        : undefined;
    let line = (written ?? typeText(propType, at))
      .replace(/\s+/g, ' ')
      .slice(0, 160);
    const members = propType.isUnion() ? propType.types : [propType];
    if (
      members.length > 1 &&
      members.every((m) => m.isLiteral()) &&
      !written?.startsWith('Texo')
    ) {
      line = members
        .map((m) => JSON.stringify((m as ts.LiteralType).value))
        .join(' | ');
    }
    const fallback = prop
      .getJsDocTags(checker)
      .find((t) => t.name === 'default');
    if (fallback?.text)
      line += ` = ${ts.displayPartsToString(fallback.text).trim()}`;
    const required = !(prop.flags & ts.SymbolFlags.Optional);
    if (required) line += ' (required)';
    const description =
      texoOwned &&
      firstSentence(
        ts.displayPartsToString(prop.getDocumentationComment(checker)),
      );
    if (description) line += ` - ${description}`;
    props.push([name, line, required]);
  }
  props.sort((a, b) => Number(b[2]) - Number(a[2]) || a[0].localeCompare(b[0]));
  return Object.fromEntries(props.map(([name, line]) => [name, line]));
}

/** A Mantine input (it has the wrapper's label and error) lists only its own props plus `inputProps: true`. */
function withSharedInputProps(
  props: ManifestProps,
): Pick<ManifestEntry, 'props' | 'inputProps'> {
  if (!('label' in props && 'error' in props && 'withAsterisk' in props))
    return { props };
  return {
    props: Object.fromEntries(
      Object.entries(props).filter(([name]) => !INPUT_PROPS.includes(name)),
    ),
    inputProps: true,
  };
}

function signatureOf(name: string) {
  const symbol = uiExports.get(name);
  if (!symbol) return undefined;
  const target = resolveAlias(symbol);
  const declaration = target.valueDeclaration ?? target.declarations?.[0];
  if (!declaration) return undefined;
  return typeText(
    checker.getTypeOfSymbolAtLocation(target, declaration),
    declaration,
  ).slice(0, 300);
}

// ---- docs files ----------------------------------------------------------------------------
interface ManifestExample {
  title: string;
  code: string;
}

const stringOf = (node: ts.Expression | undefined) =>
  node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    ? node.text
    : undefined;
const stringsOf = (node: ts.Expression | undefined) =>
  node && ts.isArrayLiteralExpression(node)
    ? node.elements.map((e) => stringOf(e)!).filter(Boolean)
    : undefined;
const prop = (object: ts.ObjectLiteralExpression, key: string) =>
  object.properties.find(
    (p): p is ts.PropertyAssignment =>
      ts.isPropertyAssignment(p) && p.name.getText() === key,
  )?.initializer;

function dedent(text: string) {
  const lines = text.split('\n');
  const indent = Math.min(
    ...lines
      .slice(1)
      .filter((l) => l.trim())
      .map((l) => l.match(/^ */)![0].length),
  );
  return [
    lines[0],
    ...lines.slice(1).map((l) => l.slice(Number.isFinite(indent) ? indent : 0)),
  ].join('\n');
}

/** Example source plus the imports and top-level sample data it uses, ready to paste into a page. */
function exampleCode(file: ts.SourceFile, fn: ts.Expression): string {
  const imports = new Map<string, Set<string>>();
  const locals: ts.Node[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node)) {
      const symbol = checker.getSymbolAtLocation(node);
      let declaration = symbol?.declarations?.[0];
      // `const [store, actions] = ...`: copy the whole declaration.
      while (declaration && ts.isBindingElement(declaration))
        declaration = declaration.parent.parent;
      if (declaration && declaration.getSourceFile() === file) {
        if (ts.isImportSpecifier(declaration)) {
          const from = (
            declaration.parent.parent.parent.moduleSpecifier as ts.StringLiteral
          ).text;
          if (from !== './define') {
            const names = imports.get(from) ?? new Set<string>();
            names.add(declaration.getText());
            imports.set(from, names);
          }
        } else if (
          ts.isVariableDeclaration(declaration) &&
          ts.isSourceFile(declaration.parent.parent.parent)
        ) {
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
  const body =
    ts.isArrowFunction(fn) && !ts.isBlock(fn.body)
      ? `export default function Example() {\n  return ${dedent(fn.body.getText()).replace(/\n/g, '\n  ')};\n}`
      : ts.isArrowFunction(fn) && ts.isBlock(fn.body)
        ? `export default function Example() ${dedent(fn.body.getText())}`
        : fn.getText();
  const importLines = [...imports]
    .sort(([a], [b]) =>
      a === '@texo/ui' ? -1 : b === '@texo/ui' ? 1 : a.localeCompare(b),
    )
    .map(
      ([from, names]) =>
        `import { ${[...names].sort().join(', ')} } from '${from}';`,
    );
  const data = locals.sort((a, b) => a.pos - b.pos).map((n) => n.getText());
  return [...importLines, '', ...(data.length ? [...data, ''] : []), body].join(
    '\n',
  );
}

interface ManifestEntry {
  name: string;
  /** The package to import it from, when it is not `@texo/ui`. */
  import?: string;
  kind: 'component' | 'hook' | 'function';
  category: string;
  summary: string;
  props?: ManifestProps;
  /** Also takes the shared `inputProps` (label, description, error, ...). */
  inputProps?: true;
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
    if (
      ts.isCallExpression(node) &&
      node.expression.getText() === 'defineDocs' &&
      ts.isArrayLiteralExpression(node.arguments[0])
    ) {
      for (const element of node.arguments[0].elements) {
        if (!ts.isObjectLiteralExpression(element)) continue;
        const name = stringOf(prop(element, 'name'))!;
        if (!uiExports.has(name))
          problems.push(
            `${fileName}: ${name} is not exported by ${Object.keys(packageIndexes).join(', ')}`,
          );
        const examples = prop(element, 'examples');
        const kind = /^use[A-Z]/.test(name)
          ? 'hook'
          : /^[A-Z]/.test(name)
            ? 'component'
            : 'function';
        entries.push({
          name,
          ...(packageOf.get(name) !== '@texo/ui'
            ? { import: packageOf.get(name) }
            : {}),
          kind,
          category: stringOf(prop(element, 'category'))!,
          summary: stringOf(prop(element, 'summary'))!,
          ...(kind === 'component'
            ? withSharedInputProps(propsOf(name) ?? {})
            : { signature: signatureOf(name) }),
          ...(stringsOf(prop(element, 'do'))?.length
            ? { do: stringsOf(prop(element, 'do')) }
            : {}),
          ...(stringsOf(prop(element, 'dont'))?.length
            ? { dont: stringsOf(prop(element, 'dont')) }
            : {}),
          examples:
            examples && ts.isObjectLiteralExpression(examples)
              ? examples.properties
                  .filter((p): p is ts.PropertyAssignment =>
                    ts.isPropertyAssignment(p),
                  )
                  .map((p) => ({
                    title: p.name.getText(),
                    code: exampleCode(file, p.initializer),
                  }))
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
const isComponentExport = (name: string) =>
  /^(Base|Texo)[A-Z]/.test(name) &&
  !!(resolveAlias(uiExports.get(name)!).flags & ts.SymbolFlags.Value);
const undocumented = [...uiExports.keys()].filter(
  (name) =>
    isComponentExport(name) &&
    !documented.has(name) &&
    !TEXO_NOT_DOCUMENTED.includes(name),
);
const hooks = [...uiExports.keys()]
  .filter((name) => /^useBase[A-Z]/.test(name) && !documented.has(name))
  .sort()
  .map((name) => ({ name, signature: signatureOf(name) }));

/** Exported Texo types that `texts` mention (`TexoTableViewColumn`, `TexoFormat`), transitively, so agents see their shape. */
function referencedTypes(texts: string[]) {
  const out: Record<string, ManifestProps | string> = {};
  const pending = [...texts];
  while (pending.length) {
    for (const [name] of pending.pop()!.matchAll(/\bTexo[A-Z]\w*/g)) {
      if (name in out || documented.has(name) || !uiExports.has(name)) continue;
      const target = resolveAlias(uiExports.get(name)!);
      if (
        !(target.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias))
      )
        continue;
      const declaration = target.declarations![0]!;
      if (
        ts.isTypeAliasDeclaration(declaration) &&
        !ts.isTypeLiteralNode(declaration.type)
      ) {
        out[name] = declaration.type.getText().replace(/\s+/g, ' ');
        pending.push(out[name] as string);
        continue;
      }
      const props = checker
        .getPropertiesOfType(checker.getDeclaredTypeOfSymbol(target))
        .map((p) => {
          const d = p.declarations?.[0];
          const written =
            d && ts.isPropertySignature(d) ? d.type?.getText() : undefined;
          const description = firstSentence(
            ts.displayPartsToString(p.getDocumentationComment(checker)),
          );
          const type = (
            written ??
            typeText(
              checker.getTypeOfSymbolAtLocation(p, declaration),
              declaration,
            )
          ).replace(/\s+/g, ' ');
          return [
            p.getName(),
            `${type}${p.flags & ts.SymbolFlags.Optional ? '' : ' (required)'}${description ? ` - ${description}` : ''}`,
          ];
        });
      out[name] = Object.fromEntries(props);
      pending.push(...props.map(([, line]) => line));
    }
  }
  return out;
}

// ---- output ----------------------------------------------------------------------------------
// Two levels, so a change request pays only for what it uses: manifest.json is the index an agent
// always reads (rules, tokens, every component with its purpose and key props); components/<Name>.json
// holds one component's full props, do/don't, complete examples and the Texo types they mention.
const pkg = JSON.parse(readFileSync(join(uiDir, 'package.json'), 'utf8')) as {
  version: string;
};
const inputProps = Object.fromEntries(
  Object.entries(propsOf('BaseTextInput') ?? {}).filter(([name]) =>
    INPUT_PROPS.includes(name),
  ),
);

// File names must differ in more than case (macOS): an API named like a component
// (`baseSpotlight` / `BaseSpotlight`) is documented inside that component's file, under `related`.
const componentFile = new Map(
  entries
    .filter((e) => e.kind === 'component')
    .map((e) => [e.name.toLowerCase(), e.name]),
);
const fileOf = (entry: ManifestEntry) =>
  entry.kind === 'component'
    ? entry.name
    : (componentFile.get(entry.name.toLowerCase()) ?? entry.name);

/** The index's one-line purpose: the summary without parentheticals, cut at its first clause once it has said enough. */
function brief(summary: string): string {
  let text = summary.replace(/\s*\([^)]*\)/g, '').replace(/[.]$/, '');
  const clause = text
    .slice(40)
    .search(/[;:]\s|\s(for|when|so|with|that|instead|and|or|in)\s/);
  if (text.length > 90 && clause >= 0) text = text.slice(0, 40 + clause);
  return text;
}

/** Required props, then the props the examples set (`size=`), in order of use: what a first draft needs. */
function keyProps(entry: ManifestEntry): string[] {
  const names = Object.keys({
    ...entry.props,
    ...(entry.inputProps ? inputProps : {}),
  });
  const required = names.filter((n) =>
    entry.props?.[n]?.includes('(required)'),
  );
  const code = entry.examples.map((e) => e.code).join('\n');
  const used = names
    .map((n) => [n, code.search(new RegExp(`\\s${n}[=\\s/>]`))] as const)
    .filter(([n, at]) => at >= 0 && !required.includes(n))
    .sort((a, b) => a[1] - b[1])
    .map(([n]) => n);
  return [...required, ...used].slice(0, 4);
}

const index = {
  name: '@texo/ui',
  version: pkg.version,
  about:
    'Texo is the component system an AI composes business app pages from. Read `rules`, pick components from `components` (by category: "Name: purpose [key props]"), then read `components/<Name>.json` next to this file for each one you use, all in one batch (parallel reads, not one per step): full props (`type = default (required) - description`), do/don\'t, a complete example file and the Texo types it needs. Hook signatures: `components/hooks.json`. Everything imports from `@texo/ui`, except the "AI" categories: `@texo/ai-elements` (chat and agent UI) and `@texo/markdown` (TexoStreamingMarkdown, TexoCodeBlock); `Base*` is Mantine under a `Base` prefix (BaseButton = Mantine Button) with Mantine\'s props.',
  rules: TEXO_AGENT_RULES,
  imports: TEXO_ALLOWED_IMPORTS,
  tokens: {
    about:
      'The only way to change how the app looks: a theme file {"preset": ..., plus any tokens to override}, e.g. {"preset":"fun","primaryColor":"orange"}. Raw colors, fonts or pixel values are refused.',
    presets: Object.fromEntries(
      Object.values(TEXO_PRESET_DEFINITIONS).map((p) => [
        p.name,
        p.description,
      ]),
    ),
    // Each token takes one of its values, except accentColors: a list of exactly four.
    values: {
      ...TEXO_TOKEN_VALUES,
      accentColors: `array of exactly 4: ${TEXO_TOKEN_VALUES.accentColors.join(', ')}`,
    },
  },
  components: Object.fromEntries(
    [...new Set(entries.map((e) => e.category))].map((category) => [
      category,
      entries
        .filter((e) => e.category === category)
        .map((e) => {
          // Key props only for Texo's own composites: agents already know Mantine's props by name.
          const props =
            e.kind === 'component' && e.name.startsWith('Texo')
              ? keyProps(e)
              : [];
          const file = fileOf(e) === e.name ? '' : ` (in ${fileOf(e)}.json)`;
          return `${e.name}: ${brief(e.summary)}${props.length ? ` [${props.join(', ')}]` : ''}${file}`;
        }),
    ]),
  ),
  hooks: `${hooks.length} more Mantine hooks as useBase* (useBaseDebouncedValue, useBaseLocalStorage, ...): names and signatures in components/hooks.json.`,
};

const detailsDir = join(root, 'components');
rmSync(detailsDir, { recursive: true, force: true });
mkdirSync(detailsDir);
const detailFiles = new Map<string, Record<string, unknown>>();
for (const entry of entries) {
  const { inputProps: shared, ...rest } = entry;
  const detail = {
    ...rest,
    ...(shared ? { props: { ...inputProps, ...entry.props } } : {}),
    // One line per array item: short lines stay readable for tools that cut long ones.
    examples: entry.examples.map((e) => ({
      title: e.title,
      code: e.code.split('\n'),
    })),
  };
  const types = referencedTypes([
    ...Object.values(detail.props ?? {}),
    entry.signature ?? '',
    ...entry.examples.map((e) => e.code),
  ]);
  const full = Object.keys(types).length ? { ...detail, types } : detail;
  const file = fileOf(entry);
  if (file === entry.name)
    detailFiles.set(file, { ...full, ...detailFiles.get(file) });
  else
    detailFiles.set(file, {
      ...detailFiles.get(file),
      related: [...((detailFiles.get(file)?.related as unknown[]) ?? []), full],
    });
}
for (const [file, detail] of detailFiles)
  writeFileSync(
    join(detailsDir, `${file}.json`),
    JSON.stringify(detail, null, 1) + '\n',
  );
writeFileSync(
  join(detailsDir, 'hooks.json'),
  JSON.stringify({ hooks }, null, 1) + '\n',
);
// Compact (whitespace costs tokens), one key or category per line for readable diffs.
const lines = Object.entries(index).map(([key, value]) =>
  key === 'components'
    ? `"components": {\n${Object.entries(value as Record<string, string[]>)
        .map(
          ([c, list]) =>
            `${JSON.stringify(c)}: [\n${list.map((l) => JSON.stringify(l)).join(',\n')}\n]`,
        )
        .join(',\n')}\n}`
    : `${JSON.stringify(key)}: ${JSON.stringify(value)}`,
);
writeFileSync(join(root, 'manifest.json'), `{\n${lines.join(',\n')}\n}\n`);
const bytes = Buffer.byteLength(JSON.stringify(index));
console.log(
  `manifest.json: ${entries.length} documented exports, ${hooks.length} more hooks, ${Math.round(bytes / 1024)} KB (~${Math.round(bytes / 4 / 1000)}k tokens) + components/<Name>.json`,
);
if (undocumented.length)
  console.log(
    `undocumented components (${undocumented.length}): ${undocumented.join(', ')}`,
  );
if (process.argv.includes('--check') && undocumented.length)
  problems.push(`${undocumented.length} components have no docs`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
