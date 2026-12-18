import type { TexoComponentDocs } from './define';

export * from './define';

const modules = import.meta.glob<{ default: TexoComponentDocs[] }>(
  './*.docs.tsx',
  { eager: true },
);

/** Every documented export, file by file (files sort by name, entries keep their order). */
export const TEXO_DOCS: TexoComponentDocs[] = Object.keys(modules)
  .sort()
  .flatMap((path) => modules[path].default);
