import type { ReactNode } from 'react';

import {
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
  children: ReactNode;
}

/**
 * The page shell every screen starts from: title and description as one unit, actions on the
 * right, an optional toolbar, then the sections. Spacing comes from the density token.
 */
export function TexoPageShell({
  title,
  description,
  actions,
  toolbar,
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
            <BaseTitle order={2}>{title}</BaseTitle>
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
      {children}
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
  /** Remove the surface padding, e.g. for an edge-to-edge table. */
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
    <BaseGroup
      justify="space-between"
      align="flex-start"
      wrap="nowrap"
      gap="md"
    >
      <BaseStack gap="2xs" miw={0}>
        {title && <BaseTitle order={4}>{title}</BaseTitle>}
        {description && (
          <BaseText c="dimmed" size="sm">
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
        overflow: 'hidden',
      }}
    >
      {header && (
        <BaseBox p="md" pb={flush ? 'md' : 0}>
          {header}
        </BaseBox>
      )}
      <BaseBox p={flush ? 0 : 'md'}>{children}</BaseBox>
    </BaseBox>
  );
}
