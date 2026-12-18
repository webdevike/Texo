// Adapted from shadcn/ui AI Elements Inline Citation (https://ui.shadcn.com/docs/ai-elements/base/inline-citation), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseAnchor,
  BaseGroup,
  BaseHoverCard,
  BaseStack,
  BaseText,
  BaseUnstyledButton,
  BaseVisuallyHidden,
} from '@texo/ui';
import { useState, type ReactNode } from 'react';

import type { TexoSourceUrlPart } from '../ui-message';
import classes from './references.module.css';
import { getTexoSourceHost } from './utils';

/** A source behind a claim: its URL, title and the passage that supports it. */
export interface TexoCitationSource {
  url: string;
  title?: string;
  /** The passage from the source that supports the sentence. */
  quote?: string;
  /** A short note on what the source is, when there is no quote. */
  description?: string;
}

export interface TexoInlineCitationProps {
  /** The sources the sentence rests on, as items or AI SDK `source-url` parts; with more than one, the card pages through them. */
  sources: readonly (TexoCitationSource | TexoSourceUrlPart)[];
  /** Marker text instead of the first source's domain, such as a citation number ("1"). */
  label?: ReactNode;
}

/** A source marker inside a sentence that shows the source's title, link and quote on hover or focus. */
export function TexoInlineCitation({
  sources,
  label,
}: TexoInlineCitationProps) {
  const [index, setIndex] = useState(0);
  if (sources.length === 0) return null;
  const current = Math.min(index, sources.length - 1);
  const source = sources[current];
  const host = getTexoSourceHost(source.url);
  const quote = 'quote' in source ? source.quote : undefined;
  const description = 'description' in source ? source.description : undefined;
  const firstHost = getTexoSourceHost(sources[0].url);
  const marker =
    label ??
    (sources.length > 1 ? `${firstHost} +${sources.length - 1}` : firstHost);
  return (
    <BaseHoverCard
      openDelay={10}
      closeDelay={150}
      width={288}
      position="top"
      interactive
      withinPortal
      onClose={() => setIndex(0)}
    >
      <BaseHoverCard.Target>
        <BaseUnstyledButton
          component="button"
          type="button"
          className={classes.citation}
        >
          <BaseVisuallyHidden>
            {sources.length > 1 ? 'Sources: ' : 'Source: '}
          </BaseVisuallyHidden>
          {marker}
        </BaseUnstyledButton>
      </BaseHoverCard.Target>
      <BaseHoverCard.Dropdown p="sm">
        <BaseStack gap="xs">
          {sources.length > 1 && (
            <BaseGroup justify="space-between" wrap="nowrap" gap="xs">
              <BaseText size="xs" c="dimmed" aria-live="polite">
                Source {current + 1} of {sources.length}
              </BaseText>
              <BaseGroup gap="2xs" wrap="nowrap">
                <BaseActionIcon
                  variant="subtle"
                  color="gray"
                  size="md"
                  aria-label="Previous source"
                  disabled={current === 0}
                  onClick={() => setIndex(current - 1)}
                >
                  <IconChevronLeft size={16} />
                </BaseActionIcon>
                <BaseActionIcon
                  variant="subtle"
                  color="gray"
                  size="md"
                  aria-label="Next source"
                  disabled={current === sources.length - 1}
                  onClick={() => setIndex(current + 1)}
                >
                  <IconChevronRight size={16} />
                </BaseActionIcon>
              </BaseGroup>
            </BaseGroup>
          )}
          <BaseStack gap="2xs">
            <BaseText size="sm" fw={600} lineClamp={2}>
              {source.title || host}
            </BaseText>
            <BaseAnchor
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              size="xs"
              c="dimmed"
            >
              {host}
              <BaseVisuallyHidden> (opens in a new tab)</BaseVisuallyHidden>
            </BaseAnchor>
          </BaseStack>
          {quote ? (
            <BaseText size="sm" className={classes.quote}>
              “{quote}”
            </BaseText>
          ) : (
            description && (
              <BaseText size="sm" c="dimmed">
                {description}
              </BaseText>
            )
          )}
        </BaseStack>
      </BaseHoverCard.Dropdown>
    </BaseHoverCard>
  );
}
