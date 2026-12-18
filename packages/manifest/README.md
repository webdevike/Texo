# @texo/manifest

What an agent reads instead of guessing, generated from `@texo/ui`'s TypeScript types and the docs in `docs/*.docs.tsx`. Ships inside `@texo/ui` (`node_modules/@texo/ui/manifest.json`, `components/`).

## Two levels

A change request pays only for what it uses.

- `manifest.json` (~9k tokens), read every time: `rules` (how a Texo page is composed), `imports` (what a page may import), `tokens` (presets and every token's allowed values) and `components` by category, one line each: `Name: purpose [key props]`. Key props are listed for Texo composites (required ones, then the ones the examples set); `Base*` components are Mantine's under a `Base` prefix with Mantine's props.
- `components/<Name>.json`, read for each component the page uses: `summary`, `props` (name to `type = default (required) - description`; Mantine styling plumbing left out, input wrapper props merged in), `do` / `dont`, `examples` (complete files as lines, each passing the guardrails) and `types` (the Texo types those mention). An API named like a component (`baseSpotlight`) lives in that component's file under `related`. Hook signatures: `components/hooks.json`.

## Docs

Each `docs/*.docs.tsx` file calls `defineDocs([...])` with `name`, `category`, `summary`, `do`, `dont` and `examples` (title to a render function). The catalog (`apps/catalog`) renders the same examples; the generator copies their source with the imports and sample data they use.

```sh
bun src/generate.ts --check   # writes manifest.json + components/, fails on undocumented components
pnpm --filter @texo/manifest test
```
