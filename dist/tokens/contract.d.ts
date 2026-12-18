/**
 * The theme contract. Users and agents change how an app looks ONLY through these tokens: every
 * field is a closed set of names, never a raw color, font stack or pixel value. `resolveTokens`
 * turns a token set into the full theme; `toMantineTheme` maps that onto Mantine.
 */
export declare const TEXO_PRESETS: readonly ["calm", "bold", "fun", "compact", "dark"];
export declare const TEXO_COLOR_SCHEMES: readonly ["light", "dark"];
/** Mantine's palettes. Any of them can be the primary color; all of them are available to `color` props. */
export declare const TEXO_COLORS: readonly ["blue", "indigo", "violet", "grape", "pink", "red", "orange", "yellow", "lime", "green", "teal", "cyan"];
export declare const TEXO_FONTS: readonly ["system", "inter", "nunito", "space-grotesk", "fraunces", "jetbrains-mono"];
export declare const TEXO_TYPE_SCALES: readonly ["small", "default", "large"];
export declare const TEXO_DENSITIES: readonly ["compact", "comfortable", "spacious"];
export declare const TEXO_RADII: readonly ["none", "small", "medium", "large", "round"];
export declare const TEXO_SHADOWS: readonly ["none", "subtle", "soft", "lifted"];
export declare const TEXO_SURFACES: readonly ["plain", "tinted"];
export declare const TEXO_BORDERS: readonly ["hairline", "strong"];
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
}
/**
 * A theme as stored in a theme file (`theme.json`, `texo.theme.json`): a preset name plus any
 * tokens that differ from it. Layers merge by spreading: `{ ...base, ...user }`.
 */
export type TexoTokens = {
    preset: TexoPresetName;
} & Partial<TexoTokenValues>;
export interface TexoPresetDefinition {
    name: TexoPresetName;
    label: string;
    description: string;
    tokens: TexoTokenValues;
}
export declare const TEXO_PRESET_DEFINITIONS: Record<TexoPresetName, TexoPresetDefinition>;
export declare const TEXO_DEFAULT_TOKENS: TexoTokens;
/** Font stacks for each approved font. Webfonts are self-hosted by @texo/ui (Fontsource). */
export declare const TEXO_FONT_STACKS: Record<TexoFontName, {
    label: string;
    stack: string;
}>;
/** Every token and its allowed values, for docs, validation messages and the JSON schema. */
export declare const TEXO_TOKEN_VALUES: {
    readonly preset: readonly ["calm", "bold", "fun", "compact", "dark"];
    readonly colorScheme: readonly ["light", "dark"];
    readonly primaryColor: readonly ["blue", "indigo", "violet", "grape", "pink", "red", "orange", "yellow", "lime", "green", "teal", "cyan"];
    readonly accentColors: readonly ["blue", "indigo", "violet", "grape", "pink", "red", "orange", "yellow", "lime", "green", "teal", "cyan"];
    readonly font: readonly ["system", "inter", "nunito", "space-grotesk", "fraunces", "jetbrains-mono"];
    readonly headingFont: readonly ["system", "inter", "nunito", "space-grotesk", "fraunces", "jetbrains-mono"];
    readonly typeScale: readonly ["small", "default", "large"];
    readonly density: readonly ["compact", "comfortable", "spacious"];
    readonly radius: readonly ["none", "small", "medium", "large", "round"];
    readonly shadow: readonly ["none", "subtle", "soft", "lifted"];
    readonly surface: readonly ["plain", "tinted"];
    readonly border: readonly ["hairline", "strong"];
};
export declare const TEXO_TOKEN_DOCS: Record<keyof typeof TEXO_TOKEN_VALUES, string>;
