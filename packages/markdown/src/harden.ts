import type { ElementContent, Root } from 'hast';

/** Where links and images may point. Unsafe protocols (`javascript:`, `data:`) never render. */
export interface TexoMarkdownSafety {
  /** URL prefixes links may point to, e.g. `['https://docs.example.com/']`. Default `['*']` (any safe URL). */
  allowedLinkPrefixes?: string[];
  /** URL prefixes images may load from. Default `['*']` (any http or https URL). */
  allowedImagePrefixes?: string[];
  /** Origin that relative URLs resolve against before they are checked, e.g. `https://app.example.com`. */
  defaultOrigin?: string;
}

/** `['*']` -> any; otherwise each prefix as a normalized absolute URL (`https://a.com` -> `https://a.com/`). */
function normalize(
  prefixes: string[] | undefined,
  origin: string | undefined,
): string[] | undefined {
  if (!prefixes || prefixes.includes('*')) return undefined;
  return prefixes.flatMap((prefix) => {
    try {
      return [new URL(prefix, origin).href];
    } catch {
      return [];
    }
  });
}

function allowed(
  value: unknown,
  prefixes: string[] | undefined,
  origin: string | undefined,
) {
  if (typeof value !== 'string') return false;
  // Protocols were already limited by the sanitizer (http, https, mailto for links; http, https for images).
  if (!prefixes) return true;
  try {
    const href = new URL(value, origin).href;
    return prefixes.some((prefix) => href.startsWith(prefix));
  } catch {
    return false;
  }
}

/**
 * Limits links and images to allowed URL prefixes, after sanitizing (the role rehype-harden plays
 * in vercel/streamdown, in a few lines). A blocked link keeps its text; a blocked image is removed.
 */
export function hardenUrls(safety: TexoMarkdownSafety) {
  const links = normalize(safety.allowedLinkPrefixes, safety.defaultOrigin);
  const images = normalize(safety.allowedImagePrefixes, safety.defaultOrigin);
  const visit = (children: ElementContent[]): ElementContent[] =>
    children.flatMap((node) => {
      if (node.type !== 'element') return [node];
      if (
        node.tagName === 'img' &&
        !allowed(node.properties.src, images, safety.defaultOrigin)
      )
        return [];
      node.children = visit(node.children);
      if (
        node.tagName === 'a' &&
        !allowed(node.properties.href, links, safety.defaultOrigin)
      )
        return node.children;
      return [node];
    });
  return (tree: Root) => {
    tree.children = visit(tree.children as ElementContent[]);
  };
}
