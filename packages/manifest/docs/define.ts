import type { ReactElement } from 'react';

/** Catalog sections, in display order. */
export const TEXO_DOC_CATEGORIES = [
  'Page and layout',
  'Business',
  'Typography',
  'Buttons and actions',
  'Inputs',
  'Dates and time',
  'Data display',
  'Charts',
  'Feedback and states',
  'Overlays',
  'Navigation',
  'Media and misc',
  'Hooks and APIs',
  'AI chat',
  'AI agent steps',
] as const;
export type TexoDocCategory = (typeof TEXO_DOC_CATEGORIES)[number];

export interface TexoComponentDocs {
  /** The export name in `@texo/ui`, `@texo/ai-elements` or `@texo/markdown` (`BaseButton`, `TexoKpiRow`, `useBaseDisclosure`). */
  name: string;
  category: TexoDocCategory;
  /** One sentence: what it is and when to reach for it. */
  summary: string;
  /** Short rules for using it well (imperative, specific). */
  do?: string[];
  /** Common misuse to avoid. */
  dont?: string[];
  /**
   * One or two named examples. Each is a component with no props whose body is copied verbatim
   * into manifest.json, so write it the way an app page should: realistic business content,
   * tokens for spacing and color, Tabler icons, `@texo/ui` exports only.
   */
  examples: Record<string, () => ReactElement>;
  /** `block` gives examples the full catalog width (tables, layouts, charts). Default `inline`. */
  layout?: 'inline' | 'block';
}

export function defineDocs(docs: TexoComponentDocs[]): TexoComponentDocs[] {
  return docs;
}
