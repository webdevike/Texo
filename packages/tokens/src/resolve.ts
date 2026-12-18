import { AA_TEXT, contrast, firstReadable, hexToRgb, mix } from './color';
import {
  TEXO_FONT_STACKS,
  TEXO_PRESET_DEFINITIONS,
  TEXO_COLORS,
  TEXO_DEFAULT_TOKENS,
  type TexoColorName,
  type TexoColorScheme,
  type TexoDensity,
  type TexoNeutral,
  type TexoTokenValues,
  type TexoTokens,
} from './contract';
import { NEUTRAL_PALETTES, PALETTES } from './palettes';

export const TEXO_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type TexoSize = (typeof TEXO_SIZES)[number];
/** Spacing adds `2xs` for the tight title + description unit (`<BaseStack gap="2xs">`). */
export type TexoSpacingKey = '2xs' | TexoSize;
export type TexoHeading = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type TexoPaletteName = keyof typeof PALETTES;
type Palette = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

export interface TexoSemanticColors {
  body: string;
  surface: string;
  card: string;
  popover: string;
  input: string;
  muted: string;
  border: string;
  text: string;
  dimmed: string;
  placeholder: string;
}

/** Contrast-safe colors for one palette in one scheme. */
export interface TexoColorRoles {
  /** `c="red"`, links, outline buttons: reaches 4.5:1 on body, surface and card. */
  text: string;
  /** Filled background (buttons, badges) and the text drawn on it, 4.5:1 apart. */
  filled: string;
  filledHover: string;
  onFilled: string;
  /** `variant="light"` tint (translucent, sits on any surface) and its hover. */
  light: string;
  lightHover: string;
  /** Text on the light tint: 4.5:1 on the tint over body, surface, card and muted. */
  onLight: string;
}

export interface TexoTableConfig {
  borders: 'horizontal' | 'grid' | 'none';
  density: 'compact' | 'comfortable';
  header: 'plain' | 'muted' | 'primary';
  hover: boolean;
  stickyHeader: boolean;
  striped: boolean;
}

export interface TexoSidebarConfig {
  activeIndicator: 'fill' | 'subtle' | 'neutral' | 'text';
  collapsible: boolean;
  density: 'compact' | 'comfortable';
  hierarchy: 'flat' | 'tree';
  nestedIndent: 'tight' | 'default';
  sections: 'plain' | 'labeled' | 'collapsible';
  width: 'compact' | 'default' | 'wide';
}

/** The full theme a token set resolves to. Derived data: edit tokens, never this. */
export interface TexoThemeConfig {
  /** The token values this theme was resolved from (preset merged with overrides). */
  tokens: TexoTokenValues & { preset: TexoTokens['preset'] };
  colorScheme: TexoColorScheme;
  primaryColor: TexoColorName;
  primaryPalette: Palette;
  /** Mantine's palettes, with `gray` and `dark` from the `neutral` token. */
  palettes: Record<TexoPaletteName, Palette>;
  /** Per palette and scheme: contrast-safe text and filled colors. */
  roles: Record<TexoColorScheme, Record<TexoPaletteName, TexoColorRoles>>;
  semantic: Record<TexoColorScheme, TexoSemanticColors>;
  /** Primary first, then the accent colors (hex, readable on the scheme's body). */
  chartColors: [string, string, string, string, string];
  /** Mantine color names for the chart series, e.g. `grape.6`, for @mantine/charts `series[].color`. */
  chartSeries: [string, string, string, string, string];
  fontFamily: string;
  fontFamilyHeadings: string;
  fontFamilyMonospace: string;
  fontSizes: Record<TexoSize, string>;
  lineHeights: Record<TexoSize, string>;
  headingSizes: Record<
    TexoHeading,
    { fontSize: string; lineHeight: string; fontWeight: string }
  >;
  /** Mantine's `medium` weight (button, tab and field labels, the app name): 510 under semibold titles (Linear's medium on Inter's variable cut), else Mantine's 600. */
  fontWeightMedium: string;
  spacing: Record<TexoSpacingKey, string>;
  radius: Record<TexoSize, string>;
  defaultRadius: TexoSize;
  shadows: Record<TexoSize, string>;
  borderWidth: string;
  table: TexoTableConfig;
  sidebar: TexoSidebarConfig;
}

const FONT_SIZES: Record<
  TexoTokenValues['typeScale'],
  Record<TexoSize, number>
> = {
  // Small (Crisp, Compact): 12px labels, 13px UI text, 14px body, Linear's steps.
  small: { xs: 0.75, sm: 0.8125, md: 0.875, lg: 1, xl: 1.125 },
  default: { xs: 0.75, sm: 0.875, md: 1, lg: 1.125, xl: 1.25 },
  large: { xs: 0.8125, sm: 0.9375, md: 1.0625, lg: 1.25, xl: 1.5 },
};
const HEADING_SIZES: Record<
  TexoTokenValues['typeScale'],
  Record<TexoHeading, number>
> = {
  small: { h1: 1.75, h2: 1.375, h3: 1.125, h4: 1, h5: 0.875, h6: 0.8125 },
  default: { h1: 2.125, h2: 1.625, h3: 1.375, h4: 1.125, h5: 1, h6: 0.875 },
  large: { h1: 2.75, h2: 2, h3: 1.625, h4: 1.25, h5: 1.0625, h6: 0.9375 },
};
const SPACING: Record<TexoDensity, Record<TexoSpacingKey, number>> = {
  compact: { '2xs': 0.25, xs: 0.5, sm: 0.625, md: 0.75, lg: 1, xl: 1.5 },
  comfortable: { '2xs': 0.25, xs: 0.625, sm: 0.75, md: 1, lg: 1.25, xl: 2 },
  spacious: { '2xs': 0.25, xs: 0.75, sm: 1, md: 1.25, lg: 1.75, xl: 2.5 },
};
const RADII: Record<
  TexoTokenValues['radius'],
  { scale: Record<TexoSize, number>; default: TexoSize }
> = {
  none: { scale: { xs: 0, sm: 0, md: 0, lg: 0, xl: 0 }, default: 'md' },
  small: {
    scale: { xs: 0.125, sm: 0.1875, md: 0.25, lg: 0.375, xl: 0.5 },
    default: 'md',
  },
  medium: {
    scale: { xs: 0.125, sm: 0.25, md: 0.5, lg: 0.75, xl: 1 },
    default: 'md',
  },
  large: {
    scale: { xs: 0.25, sm: 0.5, md: 0.75, lg: 1, xl: 1.5 },
    default: 'md',
  },
  round: { scale: { xs: 0.5, sm: 0.75, md: 1, lg: 1.5, xl: 2 }, default: 'lg' },
};
const SHADOWS: Record<
  TexoTokenValues['shadow'],
  (tint: string) => Record<TexoSize, string>
> = {
  none: () => ({ xs: 'none', sm: 'none', md: 'none', lg: 'none', xl: 'none' }),
  subtle: () => ({
    xs: '0 1px 2px rgba(0, 0, 0, 0.05)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.08)',
    md: '0 4px 12px rgba(0, 0, 0, 0.10)',
    lg: '0 8px 24px rgba(0, 0, 0, 0.12)',
    xl: '0 16px 40px rgba(0, 0, 0, 0.14)',
  }),
  soft: (tint) => ({
    xs: `0 1px 3px ${tint}1a`,
    sm: `0 3px 10px ${tint}24`,
    md: `0 8px 24px ${tint}29`,
    lg: `0 14px 36px ${tint}2e`,
    xl: `0 24px 56px ${tint}33`,
  }),
  lifted: () => ({
    xs: '0 1px 2px rgba(0, 0, 0, 0.10)',
    sm: '0 2px 6px rgba(0, 0, 0, 0.14)',
    md: '0 10px 28px rgba(0, 0, 0, 0.18)',
    lg: '0 18px 44px rgba(0, 0, 0, 0.22)',
    xl: '0 28px 64px rgba(0, 0, 0, 0.26)',
  }),
};

const rem = (n: number) => `${n}rem`;
const map = <K extends string, V, R>(
  record: Record<K, V>,
  fn: (value: V, key: K) => R,
) =>
  Object.fromEntries(
    Object.entries(record).map(([k, v]) => [k, fn(v as V, k as K)]),
  ) as Record<K, R>;

/**
 * Light surfaces: white body, cards and fields on the neutral's lightest steps. Dark: its deepest steps. In both
 * schemes the surface (the canvas behind the page: the app frame's sidebar, board lanes) sits a visible step below
 * the body (light: the neutral's second step, like Linear's grey sidebar beside its white content), so navigation
 * recedes and the content leads.
 */
function neutralSurfaces(
  { gray, dark }: { gray: readonly string[]; dark: readonly string[] },
  text: Record<TexoColorScheme, { text: string; dimmed: string }>,
): Record<TexoColorScheme, TexoSemanticColors> {
  return {
    light: {
      body: '#ffffff',
      surface: gray[1],
      card: '#ffffff',
      popover: '#ffffff',
      input: '#ffffff',
      muted: gray[1],
      border: gray[3],
      ...text.light,
      placeholder: gray[6],
    },
    dark: {
      body: dark[8],
      surface: dark[9],
      card: dark[7],
      popover: dark[6],
      input: dark[6],
      muted: dark[6],
      border: dark[5],
      ...text.dark,
      placeholder: dark[2],
    },
  };
}

const NEUTRAL: Record<
  TexoNeutral,
  Record<TexoColorScheme, TexoSemanticColors>
> = {
  gray: {
    light: {
      body: '#ffffff',
      surface: '#f8f9fa',
      card: '#ffffff',
      popover: '#ffffff',
      input: '#ffffff',
      muted: '#f1f3f5',
      border: '#dee2e6',
      text: '#1f2328',
      dimmed: '#5f666d',
      placeholder: '#868e96',
    },
    dark: {
      body: '#1f1f1f',
      surface: '#242424',
      card: '#242424',
      popover: '#2e2e2e',
      input: '#2e2e2e',
      muted: '#2e2e2e',
      border: '#3b3b3b',
      text: '#e9ecef',
      dimmed: '#a6a7ab',
      placeholder: '#828282',
    },
  },
  // Text at OKLCH L 0.24 / 0.935, dimmed at L 0.50 / 0.68, in the neutral's own hue.
  cool: neutralSurfaces(NEUTRAL_PALETTES.cool, {
    light: { text: '#18202c', dimmed: '#5b6471' },
    dark: { text: '#e5eaf0', dimmed: '#94999f' },
  }),
  warm: neutralSurfaces(NEUTRAL_PALETTES.warm, {
    light: { text: '#221f1b', dimmed: '#66635e' },
    dark: { text: '#ebe9e7', dimmed: '#9a9896' },
  }),
};

/** Surfaces (tinted ones especially) can pull secondary text under 4.5:1; move it toward the body text until it reads. */
function withReadableDimmed(colors: TexoSemanticColors): TexoSemanticColors {
  const backgrounds = [
    colors.body,
    colors.surface,
    colors.card,
    colors.popover,
    colors.muted,
  ];
  const worst = (color: string) =>
    Math.min(...backgrounds.map((bg) => contrast(color, bg)));
  let dimmed = colors.dimmed;
  for (let t = 0.05; t <= 1 && worst(dimmed) < AA_TEXT; t += 0.05)
    dimmed = mix(colors.dimmed, colors.text, t);
  // Date pickers and selects render the placeholder as real text, so it must read like dimmed text.
  return { ...colors, dimmed, placeholder: dimmed };
}

function semanticColors(
  scheme: TexoColorScheme,
  primary: Palette,
  tinted: boolean,
  neutral: TexoNeutral,
): TexoSemanticColors {
  const base = NEUTRAL[neutral][scheme];
  if (!tinted) return withReadableDimmed(base);
  if (scheme === 'light') {
    return withReadableDimmed({
      ...base,
      body: mix('#ffffff', primary[0], 0.55),
      surface: mix(primary[0], primary[1], 0.35),
      muted: primary[1],
      border: mix(primary[2], base.border, 0.35),
      text: mix(primary[9], base.text, 0.6),
    });
  }
  return withReadableDimmed({
    ...base,
    body: mix('#1a1b1e', primary[9], 0.12),
    surface: mix('#25262b', primary[9], 0.18),
    card: mix('#25262b', primary[9], 0.18),
    popover: mix('#2c2e33', primary[9], 0.2),
    muted: mix('#2c2e33', primary[9], 0.25),
    border: mix(base.border, primary[7], 0.3),
  });
}

/** The first candidate reaching 4.5:1 on every background, else the last one pushed toward `fallback` until it does. */
function readableOnAll(
  candidates: string[],
  backgrounds: string[],
  fallback: string,
): string {
  const worst = (color: string) =>
    Math.min(...backgrounds.map((bg) => contrast(color, bg)));
  const hit = candidates.find((c) => worst(c) >= AA_TEXT);
  if (hit) return hit;
  const last = candidates[candidates.length - 1];
  let text = last;
  for (let t = 0.05; t <= 1 && worst(text) < AA_TEXT; t += 0.05)
    text = mix(last, fallback, t);
  return text;
}

/** Text, filled and light-tint colors per palette that stay readable on every background of the scheme. */
function colorRoles(
  scheme: TexoColorScheme,
  semantic: TexoSemanticColors,
  palettes: Record<TexoPaletteName, Palette>,
  primary: Palette,
): Record<TexoPaletteName, TexoColorRoles> {
  const backgrounds = [
    semantic.body,
    semantic.surface,
    semantic.card,
    semantic.muted,
  ];
  // Light tint: Mantine's translucent shade (6 at 10% light, 8 at 15% dark).
  const tintShade = scheme === 'light' ? 6 : 8;
  const [alpha, hoverAlpha] = scheme === 'light' ? [0.1, 0.14] : [0.15, 0.2];
  // Selected rows, active nav items and tree nodes sit on the primary tint and carry colored text (+12, -3).
  const selected = [semantic.body, semantic.card].map((bg) =>
    mix(bg, primary[tintShade], alpha),
  );
  return map(palettes, (palette) => {
    const textShades = scheme === 'light' ? [6, 7, 8, 9] : [4, 3, 2, 1, 0];
    const fallback = scheme === 'light' ? '#000000' : '#ffffff';
    const text = readableOnAll(
      textShades.map((s) => palette[s]),
      [...backgrounds, ...selected],
      fallback,
    );
    // The palette's own tint is checked composited over every background, since it sits on whatever is below.
    const tinted = backgrounds.flatMap((bg) => [
      mix(bg, palette[tintShade], alpha),
      mix(bg, palette[tintShade], hoverAlpha),
    ]);
    const onLight = readableOnAll(
      textShades.map((s) => palette[s]),
      tinted,
      fallback,
    );
    const tintRgb = hexToRgb(palette[tintShade]).join(', ');
    // Filled: the first shade from 6 (light) / 7 (dark) that carries white text at 4.5:1; light
    // palettes (yellow, lime) keep that first shade and carry dark text instead.
    const start = scheme === 'light' ? 6 : 7;
    const whiteShade = [start, start + 1, start + 2].find(
      (s) => s <= 9 && contrast('#ffffff', palette[s]) >= AA_TEXT,
    );
    const filledShade = whiteShade ?? start;
    const onFilled =
      whiteShade === undefined
        ? firstReadable(['#1a1b1e'], palette[start], '#000000')
        : '#ffffff';
    return {
      text,
      filled: palette[filledShade],
      filledHover: palette[Math.min(9, filledShade + 1)],
      onFilled,
      light: `rgba(${tintRgb}, ${alpha})`,
      lightHover: `rgba(${tintRgb}, ${hoverAlpha})`,
      onLight,
    };
  });
}

/** Preset merged with the given overrides. Unknown or invalid values are not checked here: use `parseTokens`. */
export function tokenValues(
  tokens: TexoTokens,
): TexoTokenValues & { preset: TexoTokens['preset'] } {
  const preset =
    TEXO_PRESET_DEFINITIONS[tokens.preset] ??
    TEXO_PRESET_DEFINITIONS[TEXO_DEFAULT_TOKENS.preset];
  const overrides = Object.fromEntries(
    Object.entries(tokens).filter(([, v]) => v !== undefined),
  );
  return {
    ...preset.tokens,
    ...overrides,
    preset: preset.name,
  } as TexoTokenValues & { preset: TexoTokens['preset'] };
}

export function resolveTokens(tokens: TexoTokens): TexoThemeConfig {
  const values = tokenValues(tokens);
  const palettes = {
    ...PALETTES,
    ...NEUTRAL_PALETTES[values.neutral],
  } as Record<TexoPaletteName, Palette>;
  const primaryPalette = palettes[values.primaryColor];
  const tinted = values.surface === 'tinted';
  const semantic = {
    light: semanticColors('light', primaryPalette, tinted, values.neutral),
    dark: semanticColors('dark', primaryPalette, tinted, values.neutral),
  };
  const roles = {
    light: colorRoles('light', semantic.light, palettes, primaryPalette),
    dark: colorRoles('dark', semantic.dark, palettes, primaryPalette),
  };
  const series = [
    values.primaryColor,
    ...values.accentColors,
  ] as TexoColorName[];
  const chartShade = values.colorScheme === 'light' ? 6 : 5;
  const radius = RADII[values.radius];
  const fontSizes = FONT_SIZES[values.typeScale];
  const compact = values.density === 'compact';
  // Small type reads best in short rows (36px tables, 28px sidebar items), whatever the spacing.
  const shortRows = compact || values.typeScale === 'small';

  return {
    tokens: values,
    colorScheme: values.colorScheme,
    primaryColor: values.primaryColor,
    primaryPalette,
    palettes,
    roles,
    semantic,
    chartColors: series.map(
      (c) => palettes[c][chartShade],
    ) as TexoThemeConfig['chartColors'],
    chartSeries: series.map(
      (c) => `${c}.${chartShade}`,
    ) as TexoThemeConfig['chartSeries'],
    fontFamily: TEXO_FONT_STACKS[values.font].stack,
    fontFamilyHeadings: TEXO_FONT_STACKS[values.headingFont].stack,
    fontFamilyMonospace: TEXO_FONT_STACKS['jetbrains-mono'].stack,
    fontSizes: map(fontSizes, rem),
    lineHeights: { xs: '1.4', sm: '1.45', md: '1.55', lg: '1.6', xl: '1.65' },
    headingSizes: map(HEADING_SIZES[values.typeScale], (size) => ({
      fontSize: rem(size),
      lineHeight: size >= 2 ? '1.2' : size >= 1.375 ? '1.3' : '1.45',
      fontWeight:
        values.headingWeight === 'semibold'
          ? '600'
          : values.headingFont === 'space-grotesk' ||
              values.headingFont === 'fraunces'
            ? '650'
            : '700',
    })),
    fontWeightMedium: values.headingWeight === 'semibold' ? '510' : '600',
    spacing: map(SPACING[values.density], rem),
    radius: map(radius.scale, rem),
    defaultRadius: radius.default,
    shadows: SHADOWS[values.shadow](primaryPalette[9]),
    borderWidth: values.border === 'strong' ? '2px' : '1px',
    table: {
      borders: values.border === 'strong' ? 'grid' : 'horizontal',
      density: shortRows ? 'compact' : 'comfortable',
      header: values.surface === 'tinted' ? 'primary' : 'muted',
      hover: true,
      stickyHeader: true,
      striped: false,
    },
    sidebar: {
      activeIndicator:
        values.highlight === 'fill'
          ? 'fill'
          : values.highlight === 'tint'
            ? 'subtle'
            : 'neutral',
      collapsible: true,
      density: shortRows ? 'compact' : 'comfortable',
      hierarchy: 'flat',
      nestedIndent: compact ? 'tight' : 'default',
      sections: 'labeled',
      width: compact
        ? 'compact'
        : values.density === 'spacious'
          ? 'wide'
          : 'default',
    },
  };
}

/** Every palette name a `color` prop accepts (Mantine's, plus the stable `primary` alias). */
export const TEXO_COLOR_PROP_VALUES = [
  ...TEXO_COLORS,
  'gray',
  'dark',
  'primary',
] as const;
