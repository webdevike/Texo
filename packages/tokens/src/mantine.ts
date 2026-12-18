/**
 * Maps a resolved Texo theme onto Mantine: the theme override, the CSS variables per scheme
 * (semantic surfaces plus contrast-safe text and filled colors for every palette), and a variant
 * resolver so `filled`, `outline` and `subtle` components use those colors. Import from
 * `@texo/tokens/mantine`; the token contract itself (`@texo/tokens`) has no Mantine runtime.
 */
import {
  defaultVariantColorsResolver,
  type CSSVariablesResolver,
  type MantineColorShade,
  type MantineColorsTuple,
  type MantineThemeOverride,
  type VariantColorsResolver,
} from '@mantine/core';

import { contrast, AA_TEXT } from './color';
import { PALETTES } from './palettes';
import type { TexoColorScheme } from './contract';
import type { TexoPaletteName, TexoThemeConfig } from './resolve';

const PALETTE_NAMES = Object.keys(PALETTES) as TexoPaletteName[];

function paletteName(
  config: TexoThemeConfig,
  color: string | undefined,
): { name: TexoPaletteName; shade?: number } | null {
  const [raw, shade] = (color || 'primary').split('.');
  const name = raw === 'primary' ? config.primaryColor : raw;
  if (!(name in PALETTES)) return null;
  return {
    name: name as TexoPaletteName,
    shade: shade === undefined ? undefined : Number(shade),
  };
}

function schemeVariables(
  config: TexoThemeConfig,
  scheme: TexoColorScheme,
): Record<string, string> {
  const semantic = config.semantic[scheme];
  const roles = config.roles[scheme];
  const primary = roles[config.primaryColor];
  const vars: Record<string, string> = {
    '--mantine-color-body': semantic.body,
    '--mantine-color-text': semantic.text,
    '--mantine-color-dimmed': semantic.dimmed,
    '--mantine-color-placeholder': semantic.placeholder,
    '--mantine-color-default': semantic.input,
    '--mantine-color-default-hover': semantic.muted,
    '--mantine-color-default-color': semantic.text,
    '--mantine-color-default-border': semantic.border,
    '--mantine-color-anchor': primary.text,
    '--mantine-color-error': roles.red.text,
    // Mantine's dimmed is gray.6 (light) / dark.2 (dark), and its components also use those shades
    // directly for secondary text (notification descriptions, slider marks, breadcrumb separators).
    [scheme === 'light' ? '--mantine-color-gray-6' : '--mantine-color-dark-2']:
      semantic.dimmed,
    '--mantine-primary-color-filled': primary.filled,
    '--mantine-primary-color-filled-hover': primary.filledHover,
    '--mantine-primary-color-contrast': primary.onFilled,
    '--mantine-primary-color-light': primary.light,
    '--mantine-primary-color-light-hover': primary.lightHover,
    '--mantine-primary-color-light-color': primary.onLight,
    '--texo-color-surface': semantic.surface,
    '--texo-color-card': semantic.card,
    '--texo-color-popover': semantic.popover,
    '--texo-color-input': semantic.input,
    '--texo-color-muted': semantic.muted,
    // The neutral highlight (current sidebar item, hovered or selected menu and ⌘K rows): a 5% ink wash, measured on
    // Linear, visible on any surface (a gray fill vanishes on the dark popover, which is the muted color).
    '--texo-color-highlight':
      scheme === 'light' ? 'rgba(0, 0, 0, 0.055)' : 'rgba(255, 255, 255, 0.05)',
    '--texo-chat-context-background': semantic.surface,
  };
  // `primary` is the stable alias consumers use (`c="primary"`), whatever the primary color is.
  for (const [name, role] of [
    ...PALETTE_NAMES.map((n) => [n, roles[n]] as const),
    ['primary', primary] as const,
  ]) {
    vars[`--mantine-color-${name}-text`] = role.text;
    vars[`--mantine-color-${name}-outline`] = role.text;
    vars[`--mantine-color-${name}-filled`] = role.filled;
    vars[`--mantine-color-${name}-filled-hover`] = role.filledHover;
    vars[`--texo-color-${name}-on-filled`] = role.onFilled;
    vars[`--mantine-color-${name}-light`] = role.light;
    vars[`--mantine-color-${name}-light-hover`] = role.lightHover;
    vars[`--mantine-color-${name}-light-color`] = role.onLight;
  }
  return vars;
}

export function toMantineCssVariables(
  config: TexoThemeConfig,
): CSSVariablesResolver {
  const { sidebar, table } = config;
  const variables: Record<string, string> = {
    '--texo-border-width': config.borderWidth,
    '--texo-card-shadow': 'none',
    '--texo-control-shadow': 'none',
    '--texo-sidebar-active-background':
      sidebar.activeIndicator === 'text'
        ? 'transparent'
        : sidebar.activeIndicator === 'fill'
          ? 'var(--mantine-primary-color-filled)'
          : sidebar.activeIndicator === 'neutral'
            ? 'var(--texo-color-highlight)'
            : 'var(--mantine-primary-color-light)',
    '--texo-sidebar-active-color':
      sidebar.activeIndicator === 'fill'
        ? 'var(--mantine-primary-color-contrast)'
        : sidebar.activeIndicator === 'neutral'
          ? 'var(--mantine-color-text)'
          : 'var(--mantine-primary-color-light-color)',
    // Hover on sidebar rows: a lighter ink wash than the current item, readable on any surface the sidebar sits on.
    '--texo-sidebar-hover-background':
      'color-mix(in srgb, var(--texo-color-highlight) 65%, transparent)',
    // With a neutral highlight the current item stands out by ink, so the others step back halfway to secondary ink
    // (a mix of two readable inks stays readable).
    '--texo-sidebar-color':
      sidebar.activeIndicator === 'neutral'
        ? 'color-mix(in srgb, var(--mantine-color-text), var(--mantine-color-dimmed))'
        : 'var(--mantine-color-text)',
    '--texo-sidebar-indent':
      sidebar.hierarchy === 'flat'
        ? '0px'
        : sidebar.nestedIndent === 'tight'
          ? '14px'
          : '24px',
    '--texo-sidebar-section-display':
      sidebar.sections === 'plain' ? 'none' : 'block',
    '--texo-sidebar-row-height':
      sidebar.density === 'compact' ? '28px' : '34px',
    '--texo-sidebar-width':
      sidebar.width === 'compact'
        ? '220px'
        : sidebar.width === 'wide'
          ? '300px'
          : '260px',
    '--texo-table-border-style': table.borders,
    '--texo-table-header-background':
      table.header === 'primary'
        ? 'var(--mantine-primary-color-light)'
        : table.header === 'muted'
          ? 'var(--texo-color-muted)'
          : 'transparent',
    // On the primary tint, header text takes the tint's own readable color.
    '--texo-table-header-color':
      table.header === 'primary'
        ? 'var(--mantine-primary-color-light-color)'
        : 'var(--mantine-color-dimmed)',
    '--texo-table-row-height': table.density === 'compact' ? '36px' : '46px',
  };
  config.chartColors.forEach(
    (color, i) => (variables[`--texo-chart-${i + 1}`] = color),
  );
  const light = schemeVariables(config, 'light');
  const dark = schemeVariables(config, 'dark');
  return () => ({ variables, light, dark });
}

/** Filled, light, outline and subtle variants read the contrast-safe roles instead of a fixed shade. */
export function toVariantColorResolver(
  config: TexoThemeConfig,
): VariantColorsResolver {
  return (input) => {
    const base = defaultVariantColorsResolver(input);
    const parsed = paletteName(config, input.color);
    if (!parsed) return base;
    const { name, shade } = parsed;
    if (input.variant === 'filled') {
      if (shade !== undefined) {
        const background = config.palettes[name][shade];
        const color =
          contrast('#ffffff', background) >= AA_TEXT ? '#ffffff' : '#1a1b1e';
        return {
          ...base,
          background,
          hover: config.palettes[name][Math.min(9, shade + 1)],
          color,
          hoverColor: color,
        };
      }
      return {
        ...base,
        background: `var(--mantine-color-${name}-filled)`,
        hover: `var(--mantine-color-${name}-filled-hover)`,
        color: `var(--texo-color-${name}-on-filled)`,
        hoverColor: `var(--texo-color-${name}-on-filled)`,
      };
    }
    if (input.variant === 'light' && shade === undefined) {
      return {
        ...base,
        background: `var(--mantine-color-${name}-light)`,
        hover: `var(--mantine-color-${name}-light-hover)`,
        color: `var(--mantine-color-${name}-light-color)`,
        hoverColor: `var(--mantine-color-${name}-light-color)`,
      };
    }
    if (input.variant === 'outline') {
      return {
        ...base,
        color: `var(--mantine-color-${name}-text)`,
        border: `1px solid var(--mantine-color-${name}-text)`,
      };
    }
    if (input.variant === 'subtle' || input.variant === 'transparent') {
      return {
        ...base,
        color: `var(--mantine-color-${name}-text)`,
        hoverColor: `var(--mantine-color-${name}-text)`,
      };
    }
    return base;
  };
}

export function toMantineTheme(config: TexoThemeConfig): MantineThemeOverride {
  const primary = config.roles;
  const shadeOf = (scheme: TexoColorScheme) =>
    Math.max(
      0,
      config.primaryPalette.indexOf(
        primary[scheme][config.primaryColor].filled,
      ),
    ) as MantineColorShade;
  return {
    autoContrast: false,
    colors: {
      ...Object.fromEntries(
        PALETTE_NAMES.map((name) => [
          name,
          [...config.palettes[name]] as unknown as MantineColorsTuple,
        ]),
      ),
      primary: [...config.primaryPalette] as unknown as MantineColorsTuple,
    },
    primaryColor: config.primaryColor,
    primaryShade: { light: shadeOf('light'), dark: shadeOf('dark') },
    variantColorResolver: toVariantColorResolver(config),
    cursorType: 'pointer',
    focusRing: 'auto',
    respectReducedMotion: true,
    fontSmoothing: true,
    fontFamily: config.fontFamily,
    fontFamilyMonospace: config.fontFamilyMonospace,
    headings: {
      fontFamily: config.fontFamilyHeadings,
      sizes: config.headingSizes,
    },
    fontSizes: config.fontSizes,
    fontWeights: { medium: config.fontWeightMedium },
    lineHeights: config.lineHeights,
    spacing: config.spacing,
    radius: config.radius,
    defaultRadius: config.defaultRadius,
    shadows: config.shadows,
  };
}
