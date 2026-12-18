import { describe, expect, it } from 'vitest';

import { contrast, mix } from './color';
import {
  TEXO_COLORS,
  TEXO_PRESETS,
  TEXO_TOKEN_VALUES,
  type TexoTokens,
} from './contract';
import { resolveTokens } from './resolve';
import { parseTokens } from './validate';

const schemes = ['light', 'dark'] as const;
/** An `rgba(r, g, b, a)` tint composited over a hex background. */
const over = (bg: string, rgba: string) => {
  const [r, g, b, alpha] = rgba.match(/[\d.]+/g)!.map(Number);
  return mix(
    bg,
    '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join(''),
    alpha,
  );
};
// Every preset, in both schemes, with every primary color, surface and neutral: the worst cases a user can pick.
const variants: TexoTokens[] = TEXO_PRESETS.flatMap((preset) =>
  schemes.flatMap((colorScheme) =>
    TEXO_COLORS.flatMap((primaryColor) =>
      TEXO_TOKEN_VALUES.surface.flatMap((surface) =>
        TEXO_TOKEN_VALUES.neutral.map(
          (neutral) =>
            ({
              preset,
              colorScheme,
              primaryColor,
              surface,
              neutral,
            }) as TexoTokens,
        ),
      ),
    ),
  ),
);

describe('resolved themes stay readable', () => {
  it.each(variants.map((t) => [JSON.stringify(t), t] as const))(
    '%s',
    (_, tokens) => {
      const config = resolveTokens(tokens);
      const s = config.semantic[config.colorScheme];
      for (const bg of [s.body, s.surface, s.card, s.popover, s.muted]) {
        expect(contrast(s.text, bg)).toBeGreaterThanOrEqual(7);
        expect(contrast(s.dimmed, bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(s.placeholder, bg)).toBeGreaterThanOrEqual(4.5);
      }
      const primaryTint =
        config.roles[config.colorScheme][config.primaryColor].light;
      const selected = [s.body, s.card].map((bg) => over(bg, primaryTint));
      for (const role of Object.values(config.roles[config.colorScheme])) {
        for (const bg of [s.body, s.surface, s.card, s.muted, ...selected])
          expect(contrast(role.text, bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(role.onFilled, role.filled)).toBeGreaterThanOrEqual(
          4.5,
        );
        for (const bg of [s.body, s.surface, s.card, s.muted])
          expect(
            contrast(role.onLight, over(bg, role.lightHover)),
          ).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});

describe('tokens', () => {
  it('a user layer overrides only what it names', () => {
    const base: TexoTokens = { preset: 'calm', primaryColor: 'teal' };
    const user: TexoTokens = {
      preset: 'calm',
      colorScheme: 'dark',
      radius: 'round',
    };
    const config = resolveTokens({ ...base, ...user });
    expect(config.tokens).toMatchObject({
      primaryColor: 'teal',
      colorScheme: 'dark',
      radius: 'round',
      font: 'inter',
    });
    expect(config.defaultRadius).toBe('lg');
  });

  it('presets differ in what makes them recognizable', () => {
    const fun = resolveTokens({ preset: 'fun' });
    const compact = resolveTokens({ preset: 'compact' });
    expect(fun.fontFamily).toContain('Nunito');
    expect(parseFloat(fun.spacing.md)).toBeGreaterThan(
      parseFloat(compact.spacing.md),
    );
    expect(parseFloat(fun.fontSizes.md)).toBeGreaterThan(
      parseFloat(compact.fontSizes.md),
    );
    expect(fun.semantic.light.body).not.toBe('#ffffff');
    expect(resolveTokens({ preset: 'dark' }).colorScheme).toBe('dark');
  });

  it('refuses raw values and unknown keys with the allowed values', () => {
    expect(parseTokens({ preset: 'fun', primaryColor: 'grape' })).toEqual({
      ok: true,
      tokens: { preset: 'fun', primaryColor: 'grape' },
    });
    const raw = parseTokens({
      preset: 'fun',
      primaryColor: '#ff00aa',
      fontFamily: 'Comic Sans',
      radius: '12px',
    });
    expect(raw.ok).toBe(false);
    const errors = raw.ok ? [] : raw.errors;
    expect(errors).toHaveLength(3);
    expect(errors[0]).toContain('"grape"');
    expect(errors[1]).toContain('Unknown token "fontFamily"');
    expect(parseTokens({ primaryColor: 'red' })).toMatchObject({ ok: false });
    expect(
      parseTokens({ preset: 'calm', accentColors: ['red'] }),
    ).toMatchObject({ ok: false });
    expect(parseTokens('dark')).toMatchObject({ ok: false });
  });
});
