// Architecture boundaries, checked by `pnpm guard boundaries` (pre-commit on staged files, CI on the
// whole repo). Workspace package cycles are checked from package.json in scripts/guard.mts.
const MANTINE_ALLOWED = [
  // The home of Mantine: @texo/ui wraps it as Base*. Inside packages/ui/src only mantine.ts and
  // mantine-*.ts import it (the Oxlint rule in .oxlintrc.json).
  '^packages/ui/',
  // The token contract maps onto Mantine's theme (`@texo/tokens/mantine`).
  '^packages/tokens/src/mantine\\.ts$',
  // The quality gate's tests render a real Mantine page.
  '^packages/quality/test/',
  // The platform chrome mounts Mantine's providers and styles for every layer.
  '^apps/platform/src/shell/',
  // Layer pages: the platform's layer guard (apps/platform/src/guard.ts) owns their allowed imports.
  '^examples/',
];

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'packages-not-to-apps',
      comment:
        'packages/* are libraries; they never import an app. Move the shared code into a package.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    {
      name: 'not-to-examples',
      comment:
        'examples/* are sample apps on top of Texo; nothing outside examples/ imports them.',
      severity: 'error',
      from: { pathNot: '^examples/' },
      to: { path: '^examples/' },
    },
    {
      name: 'mantine-only-in-ui',
      comment:
        'Import Base* components and hooks from @texo/ui instead of @mantine/*. Allowed importers are listed in .dependency-cruiser.cjs (MANTINE_ALLOWED).',
      severity: 'error',
      from: { pathNot: MANTINE_ALLOWED },
      to: { path: '(^|/)@mantine/' },
    },
    {
      name: 'no-deep-import-into-package',
      comment:
        'Import another workspace package by its name and exports (@texo/x, @texo/x/sub), never by a relative path into its files.',
      severity: 'error',
      from: { path: '^(apps|packages|examples)/([^/]+)/' },
      to: {
        path: '^(apps|packages|examples)/',
        pathNot: '^$1/$2/',
        dependencyTypes: ['local'],
      },
    },
    {
      name: 'not-to-unresolvable',
      comment:
        'The import does not resolve: a missing file, or a path a package does not export.',
      severity: 'error',
      from: {},
      // Build-time modules: Vite virtual modules, the platform's `texo:app` and a layer's `apiModule` (`@<app>/api`).
      to: {
        couldNotResolve: true,
        pathNot: ['^(virtual|texo):', '^@[a-z0-9-]+/api$'],
      },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: {
      path: '^(apps|packages|examples)/[^/]+/(dist|coverage|\\.alchemy|\\.wrangler|proof|test-results|playwright-report)/',
    },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.base.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: [
        '.ts',
        '.tsx',
        '.mts',
        '.cts',
        '.js',
        '.jsx',
        '.mjs',
        '.cjs',
        '.json',
        '.d.ts',
      ],
    },
    reporterOptions: { text: { highlightFocused: true } },
  },
};
