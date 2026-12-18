// Mantine under stable Texo names. The aliases are generated (src/mantine-base.ts); this file
// adds the few hand-written type aliases the generator cannot infer.
export * from './mantine-base';
export type { TreeNodeData as BaseTreeNodeData } from './mantine';
// Code highlighting setup for hosts that render BaseCodeHighlight with shiki.
export {
  CodeHighlightAdapterProvider as BaseCodeHighlightAdapterProvider,
  createShikiAdapter as createBaseShikiAdapter,
} from './mantine';
