/**
 * `texo init <dir>`: a ready Texo app. Vite + React + @texo/ui with the theme file (tokens),
 * the guardrails (Oxlint), the agent manifest wired into AGENTS.md, a first page, and scripts
 * for dev, build, typecheck, lint and the quality gate.
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { recommended } from '@texo/eslint-plugin';
import { TEXO_DEFAULT_TOKENS } from '@texo/tokens';

export const DEFAULT_UI_SPEC = 'github:webdevike/Texo#ui-v0.5.0';

const MANTINE = '9.9.1';
const MANTINE_PACKAGES = [
  'carousel',
  'charts',
  'code-highlight',
  'core',
  'dates',
  'dropzone',
  'form',
  'hooks',
  'modals',
  'notifications',
  'spotlight',
];

/** What @texo/ui's components and an app's pages import at run time (versions from this repo's catalog). */
export const PAGE_DEPENDENCIES: Record<string, string> = {
  ...Object.fromEntries(
    MANTINE_PACKAGES.map((p) => [`@mantine/${p}`, MANTINE]),
  ),
  '@dnd-kit/core': '^6.3.1',
  '@dnd-kit/sortable': '^10.0.0',
  '@dnd-kit/utilities': '^3.2.2',
  '@tabler/icons-react': '^3.59.0',
  '@tanstack/react-virtual': '^3.14.11',
  dayjs: '^1.11.23',
  'embla-carousel': '^8.6.0',
  'embla-carousel-react': '^8.6.0',
  react: '^19.3.1',
  'react-dom': '^19.3.1',
  'react-markdown': '^10.1.0',
  recharts: '^3.11.3',
  'remark-gfm': '^4.0.1',
};
/** The TypeScript and React types new apps typecheck with. */
export const TYPE_DEV_DEPENDENCIES: Record<string, string> = {
  '@types/react': '^19.3.4',
  '@types/react-dom': '^19.3.0',
  typescript: '~7.1.2',
};

export interface InitOptions {
  /** npm spec for @texo/ui (default: the release tag). */
  ui?: string;
  /** Package name (default: the directory name). */
  name?: string;
}

function packageJson(name: string, ui: string) {
  return {
    name,
    private: true,
    version: '0.0.0',
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc --noEmit && vite build',
      preview: 'vite preview --port 4173 --strictPort',
      typecheck: 'tsc --noEmit',
      lint: 'oxlint',
      quality: 'texo-quality http://localhost:4173',
      check: 'npm run typecheck && npm run lint && texo theme && npm run build',
    },
    dependencies: { '@texo/ui': ui, ...PAGE_DEPENDENCIES },
    devDependencies: {
      ...TYPE_DEV_DEPENDENCIES,
      '@vitejs/plugin-react': '^6.3.1',
      oxlint: '^1.98.0',
      playwright: '^1.66.1',
      vite: '^8.4.4',
    },
  };
}

/** `.oxlintrc.json`: the Texo guardrails only, over src/ without the bootstrap. */
function oxlintConfig(): string {
  const config = {
    $schema: './node_modules/oxlint/configuration_schema.json',
    ignorePatterns: ['dist'],
    categories: { correctness: 'off' },
    ...recommended({
      api: [],
      files: ['src/**/*.{ts,tsx}'],
      ignores: ['src/main.tsx'],
      specifier: '@texo/ui/eslint',
    }),
  };
  return `// Texo guardrails (Oxlint): only @texo/ui, @texo/ai-elements, @texo/markdown, Mantine, Tabler icons and your
// API client may be imported;
// no raw colors or pixel values (use theme tokens); no raw HTML, scripts or foreign network calls.
// Add your API client module to \`api\` (for example ["@acme/api"]).
// They cover everything under src/ except the app's bootstrap (src/main.tsx).
${JSON.stringify(config, null, 2)}
`;
}

const FILES: Record<string, string> = {
  'tsconfig.json': JSON.stringify(
    {
      compilerOptions: {
        target: 'es2022',
        module: 'esnext',
        moduleResolution: 'bundler',
        lib: ['es2023', 'dom', 'dom.iterable'],
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        resolveJsonModule: true,
        types: ['vite/client'],
        // @texo/ui ships the AI packages as subpaths; pages import them by their own names (vite.config.ts too).
        paths: {
          '@texo/ai-elements': [
            './node_modules/@texo/ui/dist/ai-elements/index.d.ts',
          ],
          '@texo/markdown': [
            './node_modules/@texo/ui/dist/markdown/index.d.ts',
          ],
        },
      },
      include: ['src'],
    },
    null,
    2,
  ),
  'vite.config.ts': `import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // @texo/ui ships the AI packages as subpaths; pages import them by their own names (tsconfig.json too).
  resolve: {
    alias: [
      { find: /^@texo\\/ai-elements$/, replacement: '@texo/ui/ai-elements' },
      { find: /^@texo\\/markdown$/, replacement: '@texo/ui/markdown' },
    ],
  },
});
`,
  '.oxlintrc.json': oxlintConfig(),
  'index.html': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Texo app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  'src/theme.json': `${JSON.stringify(TEXO_DEFAULT_TOKENS, null, 2)}\n`,
  'src/main.tsx': `import { TexoThemeProvider, parseTokens, BaseContainer } from '@texo/ui';
import { createRoot } from 'react-dom/client';

import Home from './pages/Home';
import theme from './theme.json';

// The theme file holds tokens only ({ "preset": "fun", "primaryColor": "orange", ... }).
const tokens = parseTokens(theme);
if (!tokens.ok) throw new Error(\`src/theme.json: \${tokens.errors.join(' ')}\`);

createRoot(document.getElementById('root')!).render(
  <TexoThemeProvider tokens={tokens.tokens}>
    <BaseContainer size="lg" py="xl">
      <Home />
    </BaseContainer>
  </TexoThemeProvider>,
);
`,
  'src/pages/Home.tsx': `import { IconPlus } from '@tabler/icons-react';
import { BaseButton, TexoKpiRow, TexoPageShell, TexoSection, TexoTableView } from '@texo/ui';

const orders = [
  { id: 1, date: '2026-12-15', customer: 'Northwind Traders', status: 'Paid', total: 1840 },
  { id: 2, date: '2026-12-14', customer: 'Metro Express', status: 'Open', total: 920.5 },
  { id: 3, date: '2026-12-12', customer: 'Harbor Logistics', status: 'Paid', total: 2310 },
];

export default function Home() {
  return (
    <TexoPageShell
      title="Orders"
      description="Sample data. Replace it with your API client."
      actions={<BaseButton leftSection={<IconPlus size={16} />}>New order</BaseButton>}
    >
      <TexoKpiRow
        items={[
          { label: 'Revenue', value: 5070.5, format: 'currency', delta: 0.08 },
          { label: 'Open orders', value: 1, format: 'integer' },
        ]}
      />
      <TexoSection title="Recent orders" variant="plain">
        <TexoTableView
          rows={orders}
          noun="order"
          search={['customer']}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'customer', label: 'Customer' },
            { key: 'status', label: 'Status' },
            { key: 'total', label: 'Total', format: 'currency' },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
`,
  'AGENTS.md': `# Building pages in this app

This app is built from Texo. Before writing or changing a page:

1. Read \`node_modules/@texo/ui/manifest.json\` (about 10k tokens): the rules, the theme tokens and
   every component with its purpose and key props. Then read
   \`node_modules/@texo/ui/components/<Name>.json\` for each component you use: full props, do/don't
   and a complete example. Use only what they list; do not guess props.
2. Pages live in \`src/pages/\` and import only \`@texo/ui\`, \`@texo/ai-elements\` (chat and agent UI),
   \`@texo/markdown\`, \`@tabler/icons-react\` and the app's API client. \`npm run lint\` enforces it
   (no raw colors or pixel values, no raw HTML, no fetch).
3. The look changes only through \`src/theme.json\` (tokens, schema in
   \`node_modules/@texo/ui/tokens.schema.json\`). "Make it fun" is \`{"preset": "fun"}\` plus copy.
4. Check before you finish: \`npm run check\`, then \`npm run preview\` and \`npm run quality\`
   (overlaps, clipped text, contrast, spacing) must report 0 errors.
`,
  'texo.json': `${JSON.stringify({ url: 'http://localhost:5173' }, null, 2)}\n`,
  '.gitignore': 'node_modules\ndist\n.texo\n',
};

/** `dir` resolved, with the package name: `options.name`, else the directory name. Throws unless `dir` is empty or missing. */
export function initTarget(dir: string, name?: string) {
  const target = resolve(dir);
  if (existsSync(target) && readdirSync(target).length)
    throw new Error(`${target} is not empty`);
  return {
    target,
    name:
      name ??
      basename(target)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-'),
  };
}

/** Writes `files` (path -> content) under `target`. Returns the paths, sorted. */
export function writeFiles(
  target: string,
  files: Record<string, string>,
): string[] {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(target, path)), { recursive: true });
    writeFileSync(
      join(target, path),
      content.endsWith('\n') ? content : `${content}\n`,
    );
  }
  return Object.keys(files).sort();
}

/** Writes the app into `dir` (must be empty or missing). Returns the files written. */
export function initApp(dir: string, options: InitOptions = {}): string[] {
  const { target, name } = initTarget(dir, options.name);
  return writeFiles(target, {
    ...FILES,
    'package.json': `${JSON.stringify(packageJson(name, options.ui ?? DEFAULT_UI_SPEC), null, 2)}\n`,
  });
}
