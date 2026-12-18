/**
 * Maps a resolved Texo theme onto Mantine: the theme override, the CSS variables per scheme
 * (semantic surfaces plus contrast-safe text and filled colors for every palette), and a variant
 * resolver so `filled`, `outline` and `subtle` components use those colors. Import from
 * `@texo/tokens/mantine`; the token contract itself (`@texo/tokens`) has no Mantine runtime.
 */
import { type CSSVariablesResolver, type MantineThemeOverride, type VariantColorsResolver } from '@mantine/core';
import type { TexoThemeConfig } from './resolve';
export declare function toMantineCssVariables(config: TexoThemeConfig): CSSVariablesResolver;
/** Filled, light, outline and subtle variants read the contrast-safe roles instead of a fixed shade. */
export declare function toVariantColorResolver(config: TexoThemeConfig): VariantColorsResolver;
export declare function toMantineTheme(config: TexoThemeConfig): MantineThemeOverride;
