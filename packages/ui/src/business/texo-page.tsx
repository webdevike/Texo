import type { ReactNode } from 'react';

import {
  BaseBadge,
  BaseBox,
  BaseGroup,
  BaseStack,
  BaseText,
  BaseTitle,
} from '../components';

export interface TexoPageShellProps {
  /** What the page is about, as the user would say it ("Invoice review"). */
  title: ReactNode;
  /** One short sentence under the title: scope, period or data source. */
  description?: ReactNode;
  /** Primary actions, right of the title (a button or two). */
  actions?: ReactNode;
  /** A row under the header for page-wide controls: date range, filters, tabs. */
  toolbar?: ReactNode;
  /** A quiet status pill after the title ({ label: 'Draft', color: 'gray' }). */
  status?: { label: ReactNode; color?: string };
  children: ReactNode;
}

/**
 * The page shell every screen starts from: title and description as one unit, actions on the
 * right, an optional toolbar, then the sections. The gap after the header is bigger than the gap
 * between sections, so the header reads as its own group. Spacing comes from the density token.
 */
export function TexoPageShell({
  title,
  description,
  actions,
  toolbar,
  status,
  children,
}: TexoPageShellProps) {
  return (
    <BaseStack gap="xl" data-texo="page">
      <BaseStack gap="md">
        <BaseGroup
          justify="space-between"
          align="flex-start"
          wrap="wrap"
          gap="md"
        >
          <BaseStack gap="2xs" miw={0}>
            <BaseGroup gap="xs" wrap="nowrap" miw={0}>
              <BaseTitle order={2} style={{ letterSpacing: '-0.01em' }}>
                {title}
              </BaseTitle>
              {status && (
                <BaseBadge variant="light" color={status.color ?? 'gray'}>
                  {status.label}
                </BaseBadge>
              )}
            </BaseGroup>
            {description && (
              <BaseText c="dimmed" size="sm">
                {description}
              </BaseText>
            )}
          </BaseStack>
          {actions && <BaseGroup gap="xs">{actions}</BaseGroup>}
        </BaseGroup>
        {toolbar}
      </BaseStack>
      <BaseStack gap="lg">{children}</BaseStack>
    </BaseStack>
  );
}

export interface TexoSectionProps {
  title?: ReactNode;
  description?: ReactNode;
  /** Small controls right of the title (a segmented control, a link). */
  actions?: ReactNode;
  /**
   * `bordered` (default) puts the content on one bordered surface; `plain` leaves it on the page
   * (for a table or KPI row that already draws its own surface).
   */
  variant?: 'bordered' | 'plain';
  /**
   * Remove the surface padding for edge-to-edge content (a table, a `TexoItemList` with
   * `withBorder={false}`); a hairline then separates the header from the content.
   */
  flush?: boolean;
  children: ReactNode;
}

/** A titled block of a page: one chart, one table, one list. Use instead of stacking loose cards. */
export function TexoSection({
  title,
  description,
  actions,
  variant = 'bordered',
  flush = false,
  children,
}: TexoSectionProps) {
  const header = (title || actions) && (
    <BaseGroup justify="space-between" align="center" wrap="nowrap" gap="md">
      <BaseStack gap="2xs" miw={0}>
        {title && (
          <BaseTitle order={3} fz="sm" fw={600} lh={1.4}>
            {title}
          </BaseTitle>
        )}
        {description && (
          <BaseText c="dimmed" size="xs">
            {description}
          </BaseText>
        )}
      </BaseStack>
      {actions && (
        <BaseGroup gap="xs" wrap="nowrap">
          {actions}
        </BaseGroup>
      )}
    </BaseGroup>
  );
  if (variant === 'plain') {
    return (
      <BaseStack gap="sm" data-texo="section">
        {header}
        {children}
      </BaseStack>
    );
  }
  return (
    <BaseBox
      data-texo="section"
      bg="var(--texo-color-card)"
      style={{
        border:
          'var(--texo-border-width) solid var(--mantine-color-default-border)',
        borderRadius: 'var(--mantine-radius-default)',
        overflow: 'clip',
      }}
    >
      {header && (
        <BaseBox
          px="md"
          py="sm"
          pb={flush ? 'sm' : 0}
          style={
            flush
              ? {
                  borderBottom:
                    'var(--texo-border-width) solid var(--mantine-color-default-border)',
                }
              : undefined
          }
        >
          {header}
        </BaseBox>
      )}
      <BaseBox p={flush ? 0 : 'md'}>{children}</BaseBox>
    </BaseBox>
  );
}
