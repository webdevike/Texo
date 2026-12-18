/**
 * What an agent must know before composing a page, in the order it matters. Shipped verbatim in
 * manifest.json; the guardrails (@texo/eslint-plugin) and the quality gate (@texo/quality) enforce
 * the checkable ones.
 */
export const TEXO_AGENT_RULES: string[] = [
  'Import every component, hook and helper from `@texo/ui` (Mantine under stable `Base*` names, hooks as `useBase*`, Texo composites as `Texo*`), chat and agent UI from `@texo/ai-elements`, model-written markdown with `TexoStreamingMarkdown` from `@texo/markdown`, icons from `@tabler/icons-react`, data only from the app\'s API client. Nothing else: no other packages, no `fetch`, no `window`/`document`, no `dangerouslySetInnerHTML`, no `<script>`/`<iframe>`.',
  'Start the page with `TexoPageShell` (title + one-line description + at most two actions + optional toolbar). Then sections in order of importance: headline numbers in one `TexoKpiRow`, then each chart or list in its own `TexoSection`, records in `TexoTableView`.',
  'Hierarchy first: the number or list the user asked about comes first and biggest. Every element must earn its place; when in doubt, cut it.',
  'Spacing encodes grouping: use `BaseStack gap` between siblings (tokens `2xs`, `xs`, `sm`, `md`, `lg`, `xl`), never margins on each child. A title and its description are one unit (`gap="2xs"`), with a larger gap before the next block.',
  'No card soup: do not stack floating cards. Use `TexoSection` (one bordered surface per block), `TexoKpiRow` (one surface for all stats) and flat rows with hairline dividers. A surface has a border or a shadow, never both. No colored left stripes.',
  'Colors are theme names only: `c="dimmed"`, `color="red"`, `color="teal.7"`, `color="primary"`, `var(--mantine-color-...)`. Never hex, rgb or CSS color names. Chart series use `useTexoChartColors()` or `primary.6`. Status: red = bad, teal or green = good, in quiet `variant="light"` badges.',
  'Sizes are tokens: spacing props and `fz` take `2xs`..`xl` (or 0); `radius` takes `xs`..`xl`. Plain numbers are fine only for dimensions (`h`, `w`, `maw`, icon `size`, chart `h`).',
  'Wrap data-driven blocks in `TexoAsync` (or pass `loading`/`error` to `TexoTableView`/`TexoKpiRow`) so loading, error and empty states look right. Never print raw "Loading..." or error objects.',
  'Format numbers with `format` props or `formatTexoValue` (currency, integer, percent, date); right-align numeric columns; dates as `YYYY-MM-DD` strings in data and `Dec 1, 2026` on screen.',
  'Icons: Tabler only, size 16 in buttons and inputs, 18 next to labels; never text glyphs for arrows or checks. No em dashes in copy.',
  'Look and feel (fonts, colors, density, corners, dark mode) changes only through the theme tokens (`tokens` below), never through inline styles. "Make it fun" = a token change (`{"preset": "fun"}` or `primaryColor`, `radius`, `font`), plus copy and layout choices, not custom CSS.',
  'Use `useBase*` hooks for state (`useBaseSetState`, `useBaseDisclosure`, `useBaseInputState`); call hooks unconditionally at the top of the component.',
];

export const TEXO_ALLOWED_IMPORTS = {
  allowed: [
    '@texo/ui',
    '@texo/ai-elements',
    '@texo/markdown',
    '@tabler/icons-react',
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
    'react',
  ],
  preferred: '@texo/ui',
  api: 'The app\'s generated API client (for example `@fuel/api`) is the only data source.',
};

/** Exports that are workspace plumbing or app-root setup, not page building blocks. */
export const TEXO_NOT_DOCUMENTED = [
  'TexoAppShell',
  'TexoPanel',
  'TexoChatComposer',
  'TexoComponent',
  'TexoThemeProvider',
  'TexoThemeSync',
  'TexoColorSchemeScript',
  'TexoIcon',
  'TexoIconPicker',
  'TexoKeys',
  'TexoThemeSwatchMenu',
  'BaseCodeHighlightAdapterProvider',
  'BaseProvider',
];
