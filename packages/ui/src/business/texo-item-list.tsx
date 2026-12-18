import { IconChevronRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import {
  BaseBadge,
  BaseBox,
  BaseSkeleton,
  BaseStack,
  BaseText,
  BaseUnstyledButton,
} from '../components';
import classes from './texo-business.module.css';

export interface TexoItemListItem {
  id: string | number;
  title: ReactNode;
  /** One quiet line under the title. */
  description?: ReactNode;
  /** Right side, e.g. an amount or a date (tabular numbers). */
  meta?: ReactNode;
  /** A quiet status pill before the meta. */
  status?: { label: ReactNode; color?: string };
  /** A Tabler icon element, sized 16. */
  icon?: ReactNode;
  /** Makes the row a button that opens the item. */
  onClick?: () => void;
}

export interface TexoItemListProps {
  items: readonly TexoItemListItem[];
  loading?: boolean;
  emptyText?: ReactNode;
  /** Show at most this many rows. */
  maxItems?: number;
  /** Draw its own bordered surface (default true); false inside a `TexoSection flush`. */
  withBorder?: boolean;
}

/** Flat rows separated by hairlines, for "needs attention" and "recent" lists on a dashboard. */
export function TexoItemList({
  items,
  loading = false,
  emptyText = 'Nothing here',
  maxItems,
  withBorder = true,
}: TexoItemListProps) {
  const shown = maxItems === undefined ? items : items.slice(0, maxItems);
  return (
    <BaseBox
      className={classes.list}
      data-texo="item-list"
      data-with-border={withBorder || undefined}
      aria-busy={loading || undefined}
    >
      {loading ? (
        Array.from({ length: Math.min(maxItems ?? 4, 6) }, (_, i) => (
          <BaseBox key={i} className={classes.item}>
            <BaseStack gap="xs" style={{ flex: 1 }}>
              <BaseSkeleton h="0.75rem" w={`${55 - i * 8}%`} />
              <BaseSkeleton h="0.625rem" w="30%" />
            </BaseStack>
            <BaseSkeleton h="0.75rem" w="4rem" />
          </BaseBox>
        ))
      ) : shown.length === 0 ? (
        <BaseBox className={classes.item}>
          <BaseText size="sm" c="dimmed">
            {emptyText}
          </BaseText>
        </BaseBox>
      ) : (
        shown.map((item) => {
          const content = (
            <>
              {item.icon && (
                <BaseBox c="dimmed" display="flex" style={{ flex: 'none' }}>
                  {item.icon}
                </BaseBox>
              )}
              <BaseStack gap={2} miw={0} style={{ flex: 1 }}>
                <BaseText size="sm" fw={500}>
                  {item.title}
                </BaseText>
                {item.description && (
                  <BaseText size="xs" c="dimmed">
                    {item.description}
                  </BaseText>
                )}
              </BaseStack>
              {item.status && (
                <BaseBadge
                  variant="light"
                  color={item.status.color ?? 'gray'}
                  style={{ flex: 'none' }}
                >
                  {item.status.label}
                </BaseBadge>
              )}
              {item.meta !== undefined && (
                <BaseText
                  size="sm"
                  fw={500}
                  style={{
                    flex: 'none',
                    whiteSpace: 'nowrap',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {item.meta}
                </BaseText>
              )}
              {item.onClick && (
                <IconChevronRight
                  size={14}
                  className={classes.chevron}
                  aria-hidden
                />
              )}
            </>
          );
          return item.onClick ? (
            <BaseUnstyledButton
              key={item.id}
              className={classes.item}
              data-clickable
              onClick={item.onClick}
            >
              {content}
            </BaseUnstyledButton>
          ) : (
            <BaseBox key={item.id} className={classes.item}>
              {content}
            </BaseBox>
          );
        })
      )}
    </BaseBox>
  );
}
