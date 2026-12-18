import type { MouseEvent, ReactNode } from 'react';

import { BaseNavLink, BaseStack, BaseText, BaseTooltip } from './components';
import classes from './texo-nav.module.css';
import { useTexoTheme } from './texo-theme-provider';

/**
 * Sidebar primitives that honor `config.sidebar` from the theme configurator:
 * row height (density), active indicator, section rendering (plain / labeled /
 * collapsible) and nested indent (hierarchy). Every Texo side panel builds on these
 * so the configurator drives the app's own chrome, not just the previews.
 */

export interface TexoNavItemProps {
  active?: boolean;
  icon?: ReactNode;
  label: string;
  /** Gets the click event, so a link can let modified clicks (open in a new tab) through. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  href?: string;
  /** Icon only (a collapsed sidebar): the label moves to a tooltip and the accessible name. */
  collapsed?: boolean;
}

export function TexoNavItem({
  active,
  icon,
  label,
  onClick,
  href,
  collapsed = false,
}: TexoNavItemProps) {
  const item = (
    <BaseNavLink
      active={active}
      aria-current={active && href ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      component={href ? 'a' : 'button'}
      href={href}
      label={collapsed ? null : label}
      leftSection={icon}
      onClick={onClick}
      data-collapsed={collapsed || undefined}
      classNames={{
        root: classes.item,
        section: classes.section,
        body: classes.body,
        label: classes.label,
      }}
      variant="subtle"
    />
  );
  return collapsed ? (
    <BaseTooltip label={label} position="right" withinPortal>
      {item}
    </BaseTooltip>
  ) : (
    item
  );
}

export interface TexoNavSectionProps {
  children: ReactNode;
  label: string;
  /** Collapsed on first render when the section is collapsible. */
  defaultCollapsed?: boolean;
}

export function TexoNavSection({
  children,
  label,
  defaultCollapsed = false,
}: TexoNavSectionProps) {
  const { config } = useTexoTheme();
  const { hierarchy, sections } = config.sidebar;

  if (sections === 'collapsible') {
    return (
      <BaseNavLink
        childrenOffset={hierarchy === 'tree' ? 'var(--texo-sidebar-indent)' : 0}
        defaultOpened={!defaultCollapsed}
        label={label}
        classNames={{
          root: classes.item,
          label: classes.sectionLabel,
        }}
        variant="subtle"
      >
        <BaseStack gap={0}>{children}</BaseStack>
      </BaseNavLink>
    );
  }

  return (
    <BaseStack gap={0}>
      <BaseText className={`${classes.sectionHeading} ${classes.sectionLabel}`}>
        {label}
      </BaseText>
      <BaseStack
        gap={0}
        pl={hierarchy === 'tree' ? 'var(--texo-sidebar-indent)' : 0}
      >
        {children}
      </BaseStack>
    </BaseStack>
  );
}
