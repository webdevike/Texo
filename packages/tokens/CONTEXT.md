# @texo/tokens

The theme contract. Owns the closed token sets (preset, primary and accent colors, font, type scale, spacing, radius, density, surfaces, color scheme), the five presets (Calm, Bold, Fun, Compact, Dark), contrast-safe color resolution and the mapping onto Mantine's theme. Bundled into `@texo/ui`.

## Entry points
- `src/index.ts` (`@texo/tokens`): `parseTokens`, the token values and preset definitions.
- `src/mantine.ts` (`@texo/tokens/mantine`): tokens to a Mantine theme; the one file here that imports `@mantine/core`.
- `src/validate.ts`: validation and the JSON Schema; `schema.json` is generated from it by `scripts/schema.mts` (`pnpm --filter @texo/tokens schema`).

## Rules
- Every value comes from a closed set; `parseTokens` rejects anything else with a message an agent can act on.
- Resolution enforces contrast in every preset, scheme, primary color and surface (body text 7:1, the rest WCAG AA). A new token or palette keeps `src/tokens.test.ts` green.

## Never
- Depend on another workspace package (tokens is the bottom layer), or edit `schema.json` by hand.

## Checks
`pnpm --filter @texo/tokens typecheck`, `pnpm --filter @texo/tokens test`.
