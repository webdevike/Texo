import type { MouseEvent, ReactNode } from 'react';

import { BaseNavLink, BaseStack, BaseText, BaseTooltip } from './components';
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
      styles={{
        root: {
          height: 'var(--texo-sidebar-row-height)',
          minHeight: 'var(--texo-sidebar-row-height)',
          paddingBlock: 0,
          borderRadius: 'var(--mantine-radius-default)',
          ...(active
            ? {
                background: 'var(--texo-sidebar-active-background)',
                color: 'var(--texo-sidebar-active-color)',
              }
            : {}),
        },
        section: collapsed ? { marginInlineEnd: 0 } : undefined,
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
        styles={{
          root: {
            height: 'var(--texo-sidebar-row-height)',
            minHeight: 'var(--texo-sidebar-row-height)',
            paddingBlock: 0,
          },
          label: {
            fontSize: 'calc(var(--mantine-font-size-xs) * 0.875)',
            fontWeight: 600,
            color: 'var(--mantine-color-dimmed)',
          },
        }}
        variant="subtle"
      >
        <BaseStack gap={2}>{children}</BaseStack>
      </BaseNavLink>
    );
  }

  return (
    <BaseStack gap={2}>
      <BaseText
        c="dimmed"
        fw={600}
        px="sm"
        style={{
          display: 'var(--texo-sidebar-section-display)',
          fontSize: 'calc(var(--mantine-font-size-xs) * 0.875)',
          marginTop: 'var(--mantine-spacing-sm)',
        }}
      >
        {label}
      </BaseText>
      <BaseStack
        gap={2}
        pl={hierarchy === 'tree' ? 'var(--texo-sidebar-indent)' : 0}
      >
        {children}
      </BaseStack>
    </BaseStack>
  );
}
