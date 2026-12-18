# @texo/quality

The Texo quality gate. It loads a rendered page in Chromium (Playwright), measures every visible element with
`getBoundingClientRect` and computed styles, and reports layout and readability defects. It follows Eva's
`ui-check` heuristics, cut down to the checks an AI-composed Texo view must pass.

## Checks

| Check | Severity | Fails when |
|---|---|---|
| `overlap` | error | Text covers other text, or a control or media box (button, input, link, img, svg) covers another, by at least 2x2px. |
| `clipped-text` | error | An element with `overflow: hidden/clip` cuts its own text off by more than 1px at the side (or by more than a quarter of the font size at the bottom). |
| `clipped-text` | warning | Text truncated on purpose (`text-overflow: ellipsis`, `-webkit-line-clamp`) with no `title`, `aria-label` or `aria-description` holding the full text. |
| `contrast` | error | Text is under WCAG 2.x AA: 4.5:1, or 3:1 for large text (at least 24px, or 18.66px at weight 700+). |
| `contrast` | warning | Text sits on a background image, so contrast cannot be measured from styles. |
| `spacing` | warning | A flex or grid container that sets `gap` has gaps between consecutive children more than 2px apart (usually a stray margin on one child); or a margin or gap is off the page's spacing scale. |
| `tiny-target` | warning | An interactive element is smaller than 24x24px (WCAG 2.5.8). |
| `horizontal-overflow` | error | The document is wider than the viewport; the outermost element poking past the right edge is reported. |

What is intended, and ignored:

- **Overlap**: elements are only compared within one layer. Anything absolutely or fixed positioned (popovers,
  menus, input sections, `Overlay`, `LoadingOverlay`, corner badges) forms its own layer. Also skipped: parents
  and their children (a badge inside a button), text within one block, shapes inside an `<svg>` (chart internals),
  `pointer-events: none`, `aria-hidden`/`inert`, sticky bars, items sharing a grid cell, and boxes stacked with
  negative margins or transforms (avatar groups) as long as the box on top does not cover the text of the one
  under it (a painted avatar hiding the initials of the previous one is an error). Text over text is never intended.
- **Clipped text**: scroll containers, form fields, a box showing only the top of a much longer text (more than
  three lines cut and less than half visible: a preview or a collapsing panel), a collapsed disclosure region (an
  `aria-expanded="false"` control whose `aria-controls` names it, e.g. Spoiler) and carousel slides
  (`aria-roledescription="carousel"`).
- **Contrast**: disabled controls (`:disabled`, `aria-disabled`, `data-disabled`), `aria-hidden` text, gradient
  text. The background is the first opaque one up the ancestors, with translucent layers and the element's
  opacity composited; a gradient is judged on its worst color stop. Colors are read from `rgb()`, `rgba()` and the
  `color(srgb ...)` form Chrome emits for `color-mix()`, any other format through a canvas.
- **Spacing**: negative margins (they stack boxes; overlap judges them), a child pushed away with an `auto` margin, wrapped flex lines, grid items that do not stretch.
  The scale is every `--mantine-spacing-*` on `:root` (resolved to px) plus `0` and `2xs` (0.25rem if the page
  does not define it); without those variables (and without `spacingScale`) the scale check is off. Values under
  3px (optical nudges) or over 96px (layout offsets) and the internals of Mantine components
  (`mantine-Input-wrapper` and other non-root parts) are not judged. One warning per off-scale value, with how
  many elements use it.
- **Tiny targets**: inline links in text, a checkbox or radio with a label, disabled controls.

Every issue: `{ check, severity, selector, text?, detail, box }`. `selector` resolves to one element (generated
ids and `m_*` hashes are left out); `detail` says what was measured and what to change; `box` is in page
coordinates (for `overlap`, the intersection).

## CLI

```sh
texo-quality <url|file...> [--json] [--viewport 1280x800] [--max-warnings N]
node packages/quality/src/cli.mts http://localhost:5173/dashboard
bun packages/quality/src/cli.mts page.html --json
node packages/quality/src/cli.mts 'data:text/html,<p style="color:#aaa">low</p>'
```

Prints a summary and one row per issue for each URL (`--json`: an array of reports). Exits 1 on any error, or
when the warnings across all URLs exceed `--max-warnings` (no limit by default); 2 on bad arguments. File paths
become `file://` URLs; a hand-written `data:` URL is encoded, so `#` in it is content. Chromium must be installed
(`npx playwright install chromium`).

## API

```ts
import { annotate, checkPage, checkUrl, formatReport, snapshotName } from '@texo/quality';

// A page you already drive (a Playwright test, a story): measures it as rendered, no navigation.
const report = await checkPage(page, { scope: '[data-texo="stat"]', checks: ['overlap', 'contrast'] });
expect(report.counts.error).toBe(0);

// Load, wait for network idle and fonts, check, close.
const report2 = await checkUrl('http://localhost:5173', { viewport: { width: 390, height: 844 }, waitFor: '#app' });
console.log(formatReport(report2));

// Full-page screenshot with a box over each issue (errors red, warnings orange).
await annotate(page, report.issues, 'quality.png');

// Visual regression naming for the catalog's toHaveScreenshot: 'texo-stat--calm.png'.
snapshotName('TexoStat', 'calm');
```

`CheckOptions`: `checks` (subset to run), `scope` (selector; `horizontal-overflow` stays page wide),
`spacingScale` (px values replacing the page's scale). `checkUrl` also takes `viewport` (default 1280x800),
`waitFor` (selector or ms) and `browser` (reuse an open one).

## Development

```sh
pnpm --filter @texo/quality typecheck
pnpm --filter @texo/quality test   # static fixtures plus a server-rendered Mantine page, in headless Chromium
```
