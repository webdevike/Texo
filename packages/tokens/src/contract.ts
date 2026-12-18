/**
 * The theme contract. Users and agents change how an app looks ONLY through these tokens: every
 * field is a closed set of names, never a raw color, font stack or pixel value. `resolveTokens`
 * turns a token set into the full theme; `toMantineTheme` maps that onto Mantine.
 */

export const TEXO_PRESETS = [
  'crisp',
  'calm',
  'bold',
  'fun',
  'compact',
  'dark',
] as const;
export const TEXO_COLOR_SCHEMES = ['light', 'dark'] as const;
/** Mantine's palettes. Any of them can be the primary color; all of them are available to `color` props. */
export const TEXO_COLORS = [
  'blue',
  'indigo',
  'violet',
  'grape',
  'pink',
  'red',
  'orange',
  'yellow',
  'lime',
  'green',
  'teal',
  'cyan',
] as const;
export const TEXO_FONTS = [
  'system',
  'inter',
  'nunito',
  'space-grotesk',
  'fraunces',
  'jetbrains-mono',
] as const;
export const TEXO_TYPE_SCALES = ['small', 'default', 'large'] as const;
export const TEXO_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const TEXO_RADII = [
  'none',
  'small',
  'medium',
  'large',
  'round',
] as const;
export const TEXO_SHADOWS = ['none', 'subtle', 'soft', 'lifted'] as const;
export const TEXO_SURFACES = ['plain', 'tinted'] as const;
export const TEXO_BORDERS = ['hairline', 'strong'] as const;
/** The grays every surface, border and secondary text is drawn from: Mantine's own, or tinted cool or warm. */
export const TEXO_NEUTRALS = ['gray', 'cool', 'warm'] as const;
export const TEXO_HEADING_WEIGHTS = ['semibold', 'bold'] as const;
/** How the current item shows (active nav item): a neutral fill with strong ink, the primary tint, or a solid primary fill. */
export const TEXO_HIGHLIGHTS = ['neutral', 'tint', 'fill'] as const;

export type TexoPresetName = (typeof TEXO_PRESETS)[number];
export type TexoColorScheme = (typeof TEXO_COLOR_SCHEMES)[number];
export type TexoColorName = (typeof TEXO_COLORS)[number];
export type TexoFontName = (typeof TEXO_FONTS)[number];
export type TexoTypeScale = (typeof TEXO_TYPE_SCALES)[number];
export type TexoDensity = (typeof TEXO_DENSITIES)[number];
export type TexoRadius = (typeof TEXO_RADII)[number];
export type TexoShadow = (typeof TEXO_SHADOWS)[number];
export type TexoSurface = (typeof TEXO_SURFACES)[number];
export type TexoBorder = (typeof TEXO_BORDERS)[number];
export type TexoNeutral = (typeof TEXO_NEUTRALS)[number];
export type TexoHeadingWeight = (typeof TEXO_HEADING_WEIGHTS)[number];
export type TexoHighlight = (typeof TEXO_HIGHLIGHTS)[number];

/** Every token with a value: what a preset defines and what `resolveTokens` works from. */
export interface TexoTokenValues {
  /** Light or dark UI. */
  colorScheme: TexoColorScheme;
  /** Brand color: buttons, links, active states, the first chart series. */
  primaryColor: TexoColorName;
  /** Chart series colors after the primary, in order. */
  accentColors: [TexoColorName, TexoColorName, TexoColorName, TexoColorName];
  /** Body text font. */
  font: TexoFontName;
  /** Title font. */
  headingFont: TexoFontName;
  /** Font sizes for text and titles. */
  typeScale: TexoTypeScale;
  /** Spacing scale plus table and sidebar row heights. */
  density: TexoDensity;
  /** Corner rounding of cards, inputs and buttons. */
  radius: TexoRadius;
  /** Elevation of overlays (menus, popovers, modals) and `shadow` props. Cards stay flat. */
  shadow: TexoShadow;
  /** Plain neutral surfaces, or surfaces tinted with the primary color. */
  surface: TexoSurface;
  /** Border weight of cards, inputs and tables. */
  border: TexoBorder;
  /** Tint of the grays: surfaces, borders, secondary text, `gray` and `dark` palettes. */
  neutral: TexoNeutral;
  /** Weight of titles. */
  headingWeight: TexoHeadingWeight;
  /** How the current item shows: neutral (quiet fill, other items in secondary ink), the primary tint, or a solid primary fill. */
  highlight: TexoHighlight;
}

/**
 * A theme as stored in a theme file (`theme.json`, `texo.theme.json`): a preset name plus any
 * tokens that differ from it. Layers merge by spreading: `{ ...base, ...user }`.
 */
export type TexoTokens = { preset: TexoPresetName } & Partial<TexoTokenValues>;

export interface TexoPresetDefinition {
  name: TexoPresetName;
  label: string;
  description: string;
  tokens: TexoTokenValues;
}

export const TEXO_PRESET_DEFINITIONS: Record<
  TexoPresetName,
  TexoPresetDefinition
> = {
  crisp: {
    name: 'crisp',
    label: 'Crisp',
    description:
      'The default. Precise, quiet work UI: warm grays, Inter at 14px with semibold titles, hairlines instead of shadows, short rows, one indigo accent kept off the navigation.',
    tokens: {
      colorScheme: 'light',
      primaryColor: 'indigo',
      accentColors: ['teal', 'orange', 'pink', 'cyan'],
      font: 'inter',
      headingFont: 'inter',
      typeScale: 'small',
      density: 'comfortable',
      radius: 'medium',
      shadow: 'subtle',
      surface: 'plain',
      border: 'hairline',
      neutral: 'warm',
      headingWeight: 'semibold',
      highlight: 'neutral',
    },
  },
  calm: {
    name: 'calm',
    label: 'Calm',
    description:
      'Quiet, neutral business UI: Inter, soft corners, hairline borders.',
    tokens: {
      colorScheme: 'light',
      primaryColor: 'indigo',
      accentColors: ['teal', 'orange', 'grape', 'cyan'],
      font: 'inter',
      headingFont: 'inter',
      typeScale: 'default',
      density: 'comfortable',
      radius: 'medium',
      shadow: 'subtle',
      surface: 'plain',
      border: 'hairline',
      neutral: 'gray',
      headingWeight: 'bold',
      highlight: 'tint',
    },
  },
  bold: {
    name: 'bold',
    label: 'Bold',
    description:
      'Confident and graphic: Space Grotesk titles, tight corners, strong borders, larger type.',
    tokens: {
      colorScheme: 'light',
      primaryColor: 'violet',
      accentColors: ['orange', 'teal', 'pink', 'yellow'],
      font: 'inter',
      headingFont: 'space-grotesk',
      typeScale: 'large',
      density: 'comfortable',
      radius: 'small',
      shadow: 'none',
      surface: 'plain',
      border: 'strong',
      neutral: 'gray',
      headingWeight: 'bold',
      highlight: 'tint',
    },
  },
  fun: {
    name: 'fun',
    label: 'Fun',
    description:
      'Playful and warm: rounded Nunito, round corners, tinted surfaces, roomy spacing.',
    tokens: {
      colorScheme: 'light',
      primaryColor: 'grape',
      accentColors: ['orange', 'cyan', 'lime', 'pink'],
      font: 'nunito',
      headingFont: 'nunito',
      typeScale: 'large',
      density: 'spacious',
      radius: 'round',
      shadow: 'soft',
      surface: 'tinted',
      border: 'hairline',
      neutral: 'gray',
      headingWeight: 'bold',
      highlight: 'fill',
    },
  },
  compact: {
    name: 'compact',
    label: 'Compact',
    description:
      'Dense data work: smaller type, tight spacing, short rows, square-ish corners.',
    tokens: {
      colorScheme: 'light',
      primaryColor: 'blue',
      accentColors: ['teal', 'orange', 'violet', 'pink'],
      font: 'inter',
      headingFont: 'inter',
      typeScale: 'small',
      density: 'compact',
      radius: 'small',
      shadow: 'subtle',
      surface: 'plain',
      border: 'hairline',
      neutral: 'gray',
      headingWeight: 'bold',
      highlight: 'tint',
    },
  },
  dark: {
    name: 'dark',
    label: 'Dark',
    description: 'Low-light dark UI with a teal accent.',
    tokens: {
      colorScheme: 'dark',
      primaryColor: 'teal',
      accentColors: ['blue', 'orange', 'grape', 'yellow'],
      font: 'inter',
      headingFont: 'inter',
      typeScale: 'default',
      density: 'comfortable',
      radius: 'medium',
      shadow: 'soft',
      surface: 'plain',
      border: 'hairline',
      neutral: 'gray',
      headingWeight: 'bold',
      highlight: 'tint',
    },
  },
};

/** What a new app starts from, and the theme of any app without a theme file. */
export const TEXO_DEFAULT_TOKENS: TexoTokens = { preset: 'crisp' };

/** Font stacks for each approved font. Webfonts are self-hosted by @texo/ui (Fontsource). */
export const TEXO_FONT_STACKS: Record<
  TexoFontName,
  { label: string; stack: string }
> = {
  system: {
    label: 'System',
    stack:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  inter: {
    label: 'Inter',
    stack:
      '"Inter Variable", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  nunito: {
    label: 'Nunito',
    stack: '"Nunito Variable", Nunito, ui-rounded, -apple-system, sans-serif',
  },
  'space-grotesk': {
    label: 'Space Grotesk',
    stack:
      '"Space Grotesk Variable", "Space Grotesk", -apple-system, sans-serif',
  },
  fraunces: {
    label: 'Fraunces',
    stack: '"Fraunces Variable", Fraunces, Georgia, serif',
  },
  'jetbrains-mono': {
    label: 'JetBrains Mono',
    stack:
      '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, Menlo, monospace',
  },
};

/** Every token and its allowed values, for docs, validation messages and the JSON schema. */
export const TEXO_TOKEN_VALUES = {
  preset: TEXO_PRESETS,
  colorScheme: TEXO_COLOR_SCHEMES,
  primaryColor: TEXO_COLORS,
  accentColors: TEXO_COLORS,
  font: TEXO_FONTS,
  headingFont: TEXO_FONTS,
  typeScale: TEXO_TYPE_SCALES,
  density: TEXO_DENSITIES,
  radius: TEXO_RADII,
  shadow: TEXO_SHADOWS,
  surface: TEXO_SURFACES,
  border: TEXO_BORDERS,
  neutral: TEXO_NEUTRALS,
  headingWeight: TEXO_HEADING_WEIGHTS,
  highlight: TEXO_HIGHLIGHTS,
} as const;

export const TEXO_TOKEN_DOCS: Record<keyof typeof TEXO_TOKEN_VALUES, string> = {
  preset: "Starting point; every other token defaults to the preset's value.",
  colorScheme: 'Light or dark UI.',
  primaryColor:
    'Brand color: buttons, links, active states, the first chart series.',
  accentColors: 'Exactly four colors for chart series after the primary.',
  font: 'Body text font.',
  headingFont: 'Title font.',
  typeScale: 'Font sizes for text and titles.',
  density: 'Spacing scale plus table and sidebar row heights.',
  radius: 'Corner rounding of cards, inputs and buttons.',
  shadow: 'Elevation of overlays and shadow props; cards stay flat.',
  surface: 'Plain neutral surfaces, or surfaces tinted with the primary color.',
  border: 'Border weight of cards, inputs and tables.',
  neutral:
    'Tint of the grays (surfaces, borders, secondary text): gray, cool (blue-gray) or warm (sand-gray).',
  headingWeight:
    'Weight of titles: semibold (quieter; button and field labels drop to 500 beneath them) or bold.',
  highlight:
    'How the current nav item shows: neutral (a quiet gray fill, other items in secondary ink), tint (the primary tint) or fill (solid primary).',
};
