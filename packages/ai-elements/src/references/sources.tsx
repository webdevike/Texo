// Adapted from shadcn/ui AI Elements Sources (https://ui.shadcn.com/docs/ai-elements/base/sources), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconFileText, IconWorld } from '@tabler/icons-react';
import { BaseAvatar } from '@texo/ui';

import { TexoTrace, TexoTraceStep } from '../trace';
import type { TexoSourceDocumentPart, TexoSourceUrlPart } from '../ui-message';
import { getTexoSourceHost } from './utils';

/** A link the agent used: its URL and, when known, the page title. */
export interface TexoSource {
  url: string;
  title?: string;
  id?: string;
}

export interface TexoSourcesProps {
  /** The sources of the reply, as `{ url, title }` items or AI SDK `source-url` and `source-document` parts, deduplicated by URL. */
  sources: readonly (TexoSource | TexoSourceUrlPart | TexoSourceDocumentPart)[];
  /** Show each link's domain initials in a small avatar instead of the globe icon. */
  withFavicons?: boolean;
  /** Image URL for a link's avatar (your own favicon proxy, say); nothing is fetched from other sites unless you return one. */
  getFavicon?: (url: string) => string | undefined;
  /** Start with the list open. */
  defaultOpen?: boolean;
  /** Controlled open state, with `onOpenChange`. */
  open?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

interface Item {
  key: string;
  title: string;
  url?: string;
  description?: string;
}

function toItems(sources: TexoSourcesProps['sources']): Item[] {
  const seen = new Set<string>();
  const items: Item[] = [];
  for (const source of sources) {
    if ('type' in source && source.type === 'source-document') {
      if (seen.has(source.sourceId)) continue;
      seen.add(source.sourceId);
      items.push({
        key: source.sourceId,
        title: source.title,
        description: source.filename ?? source.mediaType,
      });
      continue;
    }
    if (seen.has(source.url)) continue;
    seen.add(source.url);
    const host = getTexoSourceHost(source.url);
    items.push({
      key: source.url,
      url: source.url,
      title: source.title || host,
      description: source.title ? host : undefined,
    });
  }
  return items;
}

/** The links an agent used for a reply: a "Used 3 sources" line that opens into one link per source. */
export function TexoSources({
  sources,
  withFavicons = false,
  getFavicon,
  defaultOpen,
  open,
  onOpenChange,
}: TexoSourcesProps) {
  const items = toItems(sources);
  if (items.length === 0) return null;
  const icon = (item: Item) => {
    if (!item.url) return <IconFileText size={16} />;
    const src = getFavicon?.(item.url);
    if (!withFavicons && !src) return <IconWorld size={16} />;
    return (
      <BaseAvatar
        size={16}
        radius="xl"
        src={src}
        name={getTexoSourceHost(item.url)}
        color="initials"
        alt=""
      />
    );
  };
  return (
    <TexoTrace>
      <TexoTraceStep
        icon={<IconWorld size={16} />}
        title={`Used ${items.length} ${items.length === 1 ? 'source' : 'sources'}`}
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange}
      >
        <TexoTrace>
          {items.map((item) => (
            <TexoTraceStep
              key={item.key}
              icon={icon(item)}
              title={item.title}
              description={item.description}
              href={item.url}
            />
          ))}
        </TexoTrace>
      </TexoTraceStep>
    </TexoTrace>
  );
}
