import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconMinus,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';

import {
  BaseBadge,
  BaseBox,
  BaseGroup,
  BaseSimpleGrid,
  BaseSkeleton,
  BaseSparkline,
  BaseStack,
  BaseText,
} from '../components';
import {
  formatTexoValue,
  type TexoFormat,
  type TexoFormatOptions,
} from './format';
import classes from './texo-business.module.css';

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
  /** Quiet text after the delta ("vs previous 30 days"). */
  deltaLabel?: ReactNode;
  /** One short line of context ("12 accounts"). */
  description?: ReactNode;
  /** A Tabler icon element, sized 16. */
  icon?: ReactNode;
  /**
   * Recent values, oldest to newest: draws a compact sparkline under the value (hidden under two
   * points). Pass it (even empty) while loading to reserve the sparkline's space.
   */
  trend?: readonly number[];
  loading?: boolean;
}

/**
 * The sparkline's chart starts its axis at zero, which flattens most business series; spread the
 * points over the full height instead (the shape matters, not the scale).
 */
function fitTrend(trend: readonly number[]) {
  const min = Math.min(...trend);
  const span = Math.max(...trend) - min;
  return trend.map((v) => (span === 0 ? 0.5 : 0.1 + (0.85 * (v - min)) / span));
}

/** One key number: label, big value, optional change, trend and context. Flat: put stats in a `TexoKpiRow`. */
export function TexoStat({
  label,
  value,
  format = 'number',
  formatOptions,
  delta,
  goodDirection = 'up',
  deltaLabel,
  description,
  icon,
  trend,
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
  const tone = flat ? 'flat' : good ? 'good' : 'bad';
  const DeltaIcon = flat
    ? IconMinus
    : hasDelta && delta > 0
      ? IconArrowUpRight
      : IconArrowDownRight;
  const showTrend = loading ? trend !== undefined : (trend?.length ?? 0) >= 2;
  return (
    <BaseStack gap="xs" data-texo="stat" miw={0} h="100%">
      <BaseGroup gap="2xs" wrap="nowrap" c="dimmed">
        {icon}
        <BaseText size="sm" c="dimmed" truncate>
          {label}
        </BaseText>
      </BaseGroup>
      <BaseStack gap="2xs">
        {loading ? (
          <BaseSkeleton className={classes.valueSkeleton} w="60%" />
        ) : (
          <BaseText component="div" className={classes.value} truncate>
            {shown}
          </BaseText>
        )}
        {(hasDelta || deltaLabel || description) && (
          <BaseGroup gap="xs" wrap="wrap" mih="1.25rem">
            {hasDelta && loading && <BaseSkeleton h="1.125rem" w="3rem" />}
            {hasDelta && !loading && (
              <BaseBadge
                variant="light"
                size="sm"
                color={flat ? 'gray' : good ? 'teal' : 'red'}
                leftSection={<DeltaIcon size={12} aria-hidden />}
                data-tone={tone}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {formatTexoValue(Math.abs(delta), 'percent')}
              </BaseBadge>
            )}
            {deltaLabel && (
              <BaseText size="xs" c="dimmed">
                {deltaLabel}
              </BaseText>
            )}
            {description && (
              <BaseText size="xs" c="dimmed">
                {description}
              </BaseText>
            )}
          </BaseGroup>
        )}
      </BaseStack>
      {showTrend && (
        <BaseBox mt="auto" className={classes.sparkline}>
          {loading ? (
            <BaseSkeleton h="100%" />
          ) : (
            <BaseSparkline
              h="100%"
              data={fitTrend(trend ?? [])}
              color="var(--mantine-primary-color-filled)"
              withGradient={false}
              fillOpacity={0.08}
              strokeWidth={1.5}
              curveType="monotone"
              aria-hidden
            />
          )}
        </BaseBox>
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
 * floating cards. Wraps to two columns on small screens; every cell takes the row's height.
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
        overflow: 'clip',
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
