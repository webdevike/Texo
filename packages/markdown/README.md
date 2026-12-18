# @texo/markdown

Markdown for model output, rendered with Texo components, safe to stream. A slim take on
[Streamdown](https://github.com/vercel/streamdown) for Mantine apps: no Tailwind, no Shiki,
Mermaid or math.

```tsx
import { TexoStreamingMarkdown } from '@texo/markdown';

<TexoStreamingMarkdown streaming={status === 'streaming'}>{text}</TexoStreamingMarkdown>;
```

- **Streaming-safe.** While `streaming`, half-written markdown is completed before it renders
  ([remend](https://www.npmjs.com/package/remend) plus two Texo handlers): `**bold` shows bold, a
  link shows as its text until its URL arrives, a half image shows nothing, a table is a table
  from its header row and a lone `**` waits for its text. No raw markers flash on screen.
- **Only the last block re-renders.** The text is split into top-level blocks; blocks that can no
  longer change are reused from the previous update (same objects, memoized rendering) and only
  the tail is parsed again: 0.4 ms per update on a 10 KB reply, against 7 ms for a full parse.
- **Safe by default.** GitHub-flavored markdown (tables, task lists, strikethrough, autolinks,
  footnotes). HTML is dropped, the tree is sanitized with GitHub's schema (no `javascript:` or
  `data:` URLs), and links and images can be limited to URL prefixes:
  `allowedLinkPrefixes={['https://docs.example.com/']} defaultOrigin="https://app.example.com"`.
- **Texo components.** `BaseTitle`, `BaseText`, `BaseAnchor`, `BaseList`, `BaseTable`,
  `BaseBlockquote`, `BaseCode`, `BaseImage`, `BaseDivider` and `BaseCheckbox` (task lists), so
  markdown follows the theme tokens and every preset. Code blocks (`TexoCodeBlock`) show their
  language and a copy button; `highlight` renders them with `BaseCodeHighlight`, which highlights
  with the app's `BaseCodeHighlightAdapterProvider` adapter.

| Prop | Default | |
|---|---|---|
| `children` | | The markdown (the whole text so far while streaming). |
| `streaming` | `false` | Complete half-written markdown. |
| `size` | `sm` | Body text size; headings scale from it. |
| `c` | | Text color (theme name). |
| `highlight` | `false` | Highlight code blocks. |
| `allowedLinkPrefixes`, `allowedImagePrefixes` | `['*']` | URL prefixes links and images may use. |
| `defaultOrigin` | | Origin relative URLs resolve against before the prefix check. |
| `repair` | | remend options (which constructs to complete). |

Also exported: `TexoCodeBlock`, `repairMarkdown(text)`, `parseMarkdownBlocks(text, safety, cache)`.

## Size

`pnpm --filter @texo/markdown size` measures a minimal consumer bundle the way Streamdown's own
[bundle-size script](https://github.com/vercel/streamdown/blob/main/scripts/bundle-size.js) does
(esbuild, minified ESM, gzip):

| Bundle | Minified | Gzipped |
|---|---|---|
| `streamdown` 2.8.3 core (`dist/index.js`, its own measurement) | 604.8 KB | 182.8 KB |
| `streamdown/core` entry (no raw HTML) | 420.2 KB | 134.2 KB |
| `@texo/markdown`, Texo peers external (React, `@texo/ui`, Mantine, Tabler) | 158.8 KB | 50.7 KB |

Peers: `react`, `@texo/ui`, `@tabler/icons-react`.

License notices: [NOTICE.md](NOTICE.md).
