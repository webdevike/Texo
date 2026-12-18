import { type TexoColorName, type TexoColorScheme, type TexoTokenValues, type TexoTokens } from './contract';
import { PALETTES } from './palettes';
export declare const TEXO_SIZES: readonly ['xs', 'sm', 'md', 'lg', 'xl'];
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
    string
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
    activeIndicator: 'fill' | 'subtle' | 'text';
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
    tokens: TexoTokenValues & {
        preset: TexoTokens['preset'];
    };
    colorScheme: TexoColorScheme;
    primaryColor: TexoColorName;
    primaryPalette: Palette;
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
    headingSizes: Record<TexoHeading, {
        fontSize: string;
        lineHeight: string;
        fontWeight: string;
    }>;
    spacing: Record<TexoSpacingKey, string>;
    radius: Record<TexoSize, string>;
    defaultRadius: TexoSize;
    shadows: Record<TexoSize, string>;
    borderWidth: string;
    table: TexoTableConfig;
    sidebar: TexoSidebarConfig;
}
/** Preset merged with the given overrides. Unknown or invalid values are not checked here: use `parseTokens`. */
export declare function tokenValues(tokens: TexoTokens): TexoTokenValues & {
    preset: TexoTokens['preset'];
};
export declare function resolveTokens(tokens: TexoTokens): TexoThemeConfig;
/** Every palette name a `color` prop accepts (Mantine's, plus the stable `primary` alias). */
export declare const TEXO_COLOR_PROP_VALUES: readonly ["blue", "indigo", "violet", "grape", "pink", "red", "orange", "yellow", "lime", "green", "teal", "cyan", "gray", "dark", "primary"];
export {};
