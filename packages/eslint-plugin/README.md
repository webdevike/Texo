# @texo/eslint-plugin

Guardrails for AI-written Texo app pages (`.ts`/`.tsx`), run by [Oxlint](https://oxc.rs) as a JS plugin (ESLint v9 plugin API). Each rule refuses something an agent tends to write that would escape the theme or the app's API client. All rules are `error` in the recommended config.

## Rules

### allowed-imports
Only these modules may be imported: `@texo/ui`, `@tabler/icons-react`, `@mantine/core`, `@mantine/hooks`, `@mantine/charts`, `@mantine/dates`, `@mantine/notifications`, `@mantine/modals`, `@mantine/spotlight`, `@mantine/dropzone`, `@mantine/carousel`, `@mantine/form`, `react`, relative files, and the app's API client.
Subpaths (`@mantine/core/styles.css`) are refused unless listed in `extra`. Dynamic `import()`, `require()` and `import x = require()` are always refused.
Options: `api: string[]` (the API client, e.g. `['@fuel/api']`), `allowRelative` (default `true`), `extra: string[]`.

### no-raw-colors
Refuses hex (`#abc`, `#aabbcc`, `#aabbccdd`) and `rgb()`, `rgba()`, `hsl()`, `hsla()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()`, `color()`:
- anywhere in `style`, `styles` and `sx` values (attributes, object keys, and variables named `styles` or `*Style(s)`), where CSS named colors (`'red'`, `'1px solid tomato'`) under a color key (`color`, `background*`, `border*`, `fill`, `stroke`, `boxShadow`...) are refused too;
- as the whole value of any other JSX prop (`c="#fff"`) or of a `color`-like object key (`{ color: '#123456' }`).

Mantine palette props are theme tokens and stay allowed: `c="red"`, `color="teal.6"`, `bg="primary"`, `c="dimmed"`, `var(--mantine-color-red-6)`. `href`, `id`, `title`, `label` and similar text props are skipped.

### no-raw-px
- Spacing props (`m*`, `p*`, `gap`, `rowGap`, `columnGap`, `spacing`, `verticalSpacing`, `horizontalSpacing`) take a token (`2xs`, `xs`, `sm`, `md`, `lg`, `xl`, or negative `-md`), `0`, or `auto` on margins.
- `fz`/`fs` take `xs`..`xl` (or `h1`..`h6`); `radius` takes `xs`..`xl` or `0`.
- Any other prop may be a number (`w`, `h`, `size`, `cols`, `order`, chart `height`...) but not a `px`/`rem`/`em` string (`w="320px"`).
- In `style`/`styles`/`sx` values: `px`/`rem`/`em` strings and bare numbers are refused, except `0` and unitless CSS (`zIndex`, `opacity`, `flex`, `fontWeight`, `lineHeight`...).
- `var(--...)` strings are always allowed. Responsive objects (`py={{ base: 'xs', md: 'lg' }}`) and both branches of `a ? b : c` are checked.

### no-raw-html
Refuses `dangerouslySetInnerHTML`; `<script>`, `<iframe>`, `<object>`, `<embed>`, `<link>`, `<meta>`, `<base>`, `<style>` (also through `createElement`/`jsx()`); `innerHTML`, `outerHTML`, `insertAdjacentHTML`; `document.write()`.

### no-foreign-network
Refuses `fetch`, `new XMLHttpRequest`, `new WebSocket`, `new EventSource` (also via `window.`/`globalThis.`), `navigator.sendBeacon`, `window.open` and `import()`. Data goes through the app's API client. With `allowSameOriginFetch: true`, `fetch('/path')` and `` fetch(`/path/${id}`) `` are allowed (never `//host`).

## Config

`.oxlintrc.json` (what `texo init` writes; apps import the plugin as `@texo/ui/eslint`):

```jsonc
{
  "jsPlugins": [{ "name": "texo", "specifier": "@texo/ui/eslint" }],
  "overrides": [
    {
      "files": ["src/**/*.{ts,tsx}"],
      "excludeFiles": ["src/main.tsx"],
      "rules": {
        "texo/allowed-imports": ["error", { "api": ["@fuel/api"] }],
        "texo/no-raw-colors": "error",
        "texo/no-raw-px": "error",
        "texo/no-raw-html": "error",
        "texo/no-foreign-network": "error"
      }
    },
    {
      "files": ["**/theme.{ts,tsx}", "**/*.theme.{ts,tsx}", "**/theme/**/*.{ts,tsx}", "**/tokens/**/*.{ts,tsx}"],
      "rules": { "texo/no-raw-colors": "off", "texo/no-raw-px": "off" }
    }
  ]
}
```

`recommended({ api, files, ignores, specifier })` returns that config (defaults: `files` `**/*.{ts,tsx}`, `specifier` `@texo/eslint-plugin`); `texo.configs.recommended` is the same without an API client. The second override turns `no-raw-colors` and `no-raw-px` off in theme files, which define the raw values. The alias `texo` keeps the rule ids `texo/<rule>`.

The rules are plain ESLint rules, so ESLint can load the plugin too; the rule tests run them with `@typescript-eslint/rule-tester`.

## lintSource

For build pipelines that check one generated file (runs the `oxlint` CLI with only the Texo rules; needs `oxlint` installed):

```ts
import { lintSource } from '@texo/eslint-plugin';

const { ok, messages } = await lintSource(source, 'src/pages/fleet.tsx', { api: ['@fuel/api'] });
// messages: { ruleId, line, column, message }[]; ruleId is null for a syntax error.
```

`ok` is false on any rule error or parse error. `lintSources([{ source, filename }], options)` checks many files in one oxlint run and returns one result per file.
