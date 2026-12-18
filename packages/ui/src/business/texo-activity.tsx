import type { ReactNode } from 'react';

import {
  BaseBox,
  BaseGroup,
  BaseSkeleton,
  BaseStack,
  BaseText,
  BaseTimeline,
} from '../components';
import { formatTexoValue } from './format';

export interface TexoActivityItem {
  id: string | number;
  /** What happened ("Invoice sent to Acme Supply"). */
  title: ReactNode;
  /** One quiet line of detail. */
  description?: ReactNode;
  /** When: `YYYY-MM-DD` or an ISO timestamp. */
  time?: string;
  /** A Tabler icon element, sized 12. */
  icon?: ReactNode;
  /** Tints the icon or the dot (`teal`, `red`); default gray. */
  color?: string;
}

export interface TexoActivityProps {
  /** Newest first. */
  items: readonly TexoActivityItem[];
  emptyText?: ReactNode;
  loading?: boolean;
}

/** A quiet timeline of what happened to a record: small bullets, hairline, title, detail and time. */
export function TexoActivity({
  items,
  emptyText = 'No activity yet',
  loading = false,
}: TexoActivityProps) {
  if (loading)
    return (
      <BaseStack gap="lg" data-texo="activity" aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <BaseGroup key={i} gap="sm" wrap="nowrap" align="flex-start">
            <BaseSkeleton circle h="1.25rem" w="1.25rem" />
            <BaseStack gap="2xs" style={{ flex: 1 }}>
              <BaseSkeleton h="0.75rem" w={`${60 - i * 10}%`} />
              <BaseSkeleton h="0.625rem" w="30%" />
            </BaseStack>
          </BaseGroup>
        ))}
      </BaseStack>
    );
  if (items.length === 0)
    return (
      <BaseText size="sm" c="dimmed" data-texo="activity">
        {emptyText}
      </BaseText>
    );
  return (
    <BaseTimeline
      data-texo="activity"
      bulletSize={20}
      lineWidth={1}
      color="gray"
    >
      {items.map((item) => (
        <BaseTimeline.Item
          key={item.id}
          bullet={
            item.icon ? (
              <BaseBox c={item.color ?? 'dimmed'} display="flex">
                {item.icon}
              </BaseBox>
            ) : (
              <BaseBox
                w="0.375rem"
                h="0.375rem"
                bg={item.color ?? 'var(--mantine-color-dimmed)'}
                style={{ borderRadius: '50%' }}
              />
            )
          }
        >
          <BaseGroup
            justify="space-between"
            align="baseline"
            wrap="nowrap"
            gap="sm"
          >
            <BaseText size="sm" fw={500} miw={0}>
              {item.title}
            </BaseText>
            {item.time && (
              <BaseText
                size="xs"
                c="dimmed"
                style={{
                  whiteSpace: 'nowrap',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatTexoValue(
                  item.time,
                  item.time.length === 10 ? 'date' : 'datetime',
                )}
              </BaseText>
            )}
          </BaseGroup>
          {item.description && (
            <BaseText size="xs" c="dimmed" mt={2}>
              {item.description}
            </BaseText>
          )}
        </BaseTimeline.Item>
      ))}
    </BaseTimeline>
  );
}
