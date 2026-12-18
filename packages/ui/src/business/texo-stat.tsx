import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconMinus,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';

import {
  BaseBox,
  BaseGroup,
  BaseSimpleGrid,
  BaseSkeleton,
  BaseStack,
  BaseText,
} from '../components';
import {
  formatTexoValue,
  type TexoFormat,
  type TexoFormatOptions,
} from './format';

export interface TexoStatProps {
  /** What is measured ("Total outstanding"). */
  label: ReactNode;
  /** The number (formatted with `format`) or ready-made content. */
  value: number | string | null | undefined;
  format?: TexoFormat;
  formatOptions?: TexoFormatOptions;
  /** Change versus the comparison period as a ratio (0.12 = +12%). */
  delta?: number | null;
  /** Which direction is good news; colors the delta. Default `up`. */
  goodDirection?: 'up' | 'down';
  /** One short line of context ("vs last 30 days", "12 accounts"). */
  description?: ReactNode;
  /** A Tabler icon element, sized 18. */
  icon?: ReactNode;
  loading?: boolean;
}

/** One key number: label, big value, optional change and context. Flat: put stats in a `TexoKpiRow`. */
export function TexoStat({
  label,
  value,
  format = 'number',
  formatOptions,
  delta,
  goodDirection = 'up',
  description,
  icon,
  loading = false,
}: TexoStatProps) {
  const shown =
    typeof value === 'number'
      ? formatTexoValue(value, format, {
          compact: Math.abs(value) >= 100_000,
          ...formatOptions,
        })
      : (value ?? '-');
  const hasDelta = typeof delta === 'number' && Number.isFinite(delta);
  const flat = hasDelta && Math.abs(delta) < 0.0005;
  const good = hasDelta && !flat && delta > 0 === (goodDirection === 'up');
  const DeltaIcon = flat
    ? IconMinus
    : hasDelta && delta > 0
      ? IconArrowUpRight
      : IconArrowDownRight;
  return (
    <BaseStack gap="2xs" data-texo="stat" miw={0}>
      <BaseGroup gap="2xs" wrap="nowrap" c="dimmed">
        {icon}
        <BaseText size="sm" c="dimmed" truncate>
          {label}
        </BaseText>
      </BaseGroup>
      {loading ? (
        <BaseSkeleton h="1.75rem" w="60%" />
      ) : (
        <BaseGroup gap="xs" align="baseline" wrap="nowrap">
          <BaseText
            fz="xl"
            fw={700}
            lh={1.2}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {shown}
          </BaseText>
          {hasDelta && (
            <BaseGroup
              gap={2}
              wrap="nowrap"
              c={flat ? 'dimmed' : good ? 'teal' : 'red'}
            >
              <DeltaIcon size={14} aria-hidden />
              <BaseText
                size="sm"
                fw={600}
                c={flat ? 'dimmed' : good ? 'teal' : 'red'}
              >
                {formatTexoValue(Math.abs(delta), 'percent')}
              </BaseText>
            </BaseGroup>
          )}
        </BaseGroup>
      )}
      {description && (
        <BaseText size="xs" c="dimmed">
          {description}
        </BaseText>
      )}
    </BaseStack>
  );
}

export interface TexoKpiRowProps {
  /** Two to six stats, most important first. */
  items: TexoStatProps[];
  loading?: boolean;
}

/**
 * The headline numbers of a page on ONE bordered surface, separated by hairlines: not a row of
 * floating cards. Wraps to two columns on small screens.
 */
export function TexoKpiRow({ items, loading }: TexoKpiRowProps) {
  return (
    <BaseBox
      data-texo="kpi-row"
      bg="var(--texo-color-card)"
      style={{
        border:
          'var(--texo-border-width) solid var(--mantine-color-default-border)',
        borderRadius: 'var(--mantine-radius-default)',
        overflow: 'hidden',
      }}
    >
      {/* Hairlines are the grid gap showing the border color through, so wrapped rows never double up. */}
      <BaseSimpleGrid
        cols={{ base: items.length % 2 === 0 ? 2 : 1, md: items.length }}
        spacing={0}
        verticalSpacing={0}
        bg="var(--mantine-color-default-border)"
        style={{ gap: 'var(--texo-border-width)' }}
      >
        {items.map((item, i) => (
          <BaseBox key={i} p="md" bg="var(--texo-color-card)">
            <TexoStat loading={loading} {...item} />
          </BaseBox>
        ))}
      </BaseSimpleGrid>
    </BaseBox>
  );
}
