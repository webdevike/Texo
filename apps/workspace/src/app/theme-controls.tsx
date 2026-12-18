import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconCheck,
  IconChevronDown,
  IconRestore,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import {
  TEXO_BORDERS,
  TEXO_COLOR_SCHEMES,
  TEXO_COLORS,
  TEXO_DENSITIES,
  TEXO_FONT_STACKS,
  TEXO_FONTS,
  TEXO_HEADING_WEIGHTS,
  TEXO_HIGHLIGHTS,
  TEXO_NEUTRALS,
  TEXO_PRESET_DEFINITIONS,
  TEXO_RADII,
  TEXO_SHADOWS,
  TEXO_SURFACES,
  TEXO_TOKEN_DOCS,
  TEXO_TYPE_SCALES,
  type TexoColorName,
  type TexoFontName,
  type TexoThemeConfig,
  type TexoTokens,
  type TexoTokenValues,
  BaseActionIcon,
  BaseCodeHighlight,
  BaseColorSwatch,
  BaseGroup,
  BaseMenu,
  BaseSegmentedControl,
  BaseSelect,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  BaseTooltip,
  BaseUnstyledButton,
  TEXO_THEME_PRESETS,
  useTexoTheme,
} from '@texo/ui';

import classes from './theme-controls.module.css';

type TokenKey = keyof TexoTokenValues;

const TOKEN_LABELS: Record<TokenKey, string> = {
  colorScheme: 'Color scheme',
  primaryColor: 'Primary color',
  accentColors: 'Chart accents',
  font: 'Font',
  headingFont: 'Heading font',
  typeScale: 'Type scale',
  density: 'Density',
  radius: 'Radius',
  shadow: 'Shadow',
  surface: 'Surface',
  border: 'Border',
  neutral: 'Grays',
  headingWeight: 'Heading weight',
  highlight: 'Highlight',
};

const titleCase = (value: string) =>
  value
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/**
 * Writes one token. A value equal to the preset's own drops the override, so the
 * theme file stays a preset plus only the tokens that differ from it.
 */
function withToken<K extends TokenKey>(
  tokens: TexoTokens,
  key: K,
  value: TexoTokenValues[K],
): TexoTokens {
  if (
    JSON.stringify(TEXO_PRESET_DEFINITIONS[tokens.preset].tokens[key]) !==
    JSON.stringify(value)
  )
    return { ...tokens, [key]: value };
  if (!(key in tokens)) return tokens;
  const next = { ...tokens };
  delete next[key];
  return next;
}

function useToken<K extends TokenKey>(key: K) {
  const { config, setTokens, tokens } = useTexoTheme();
  return {
    value: config.tokens[key],
    overridden: key in tokens,
    set: (value: TexoTokenValues[K]) =>
      setTokens((current) => withToken(current, key, value)),
    reset: () =>
      setTokens((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      }),
  };
}

function Dots({ config }: { config: TexoThemeConfig }) {
  return (
    <span aria-hidden className={classes.dots}>
      {config.chartColors.map((color, index) => (
        <span
          className={classes.dot}
          key={index}
          style={{ background: color }}
        />
      ))}
    </span>
  );
}

/** The preset menu plus theme undo and redo; sits above the token tabs. */
export function ThemeHeader() {
  const { applyPreset, canRedo, canUndo, config, redo, tokens, undo } =
    useTexoTheme();
  const current = TEXO_PRESET_DEFINITIONS[tokens.preset];
  const edited = Object.keys(tokens).length > 1;

  return (
    <div className={classes.header}>
      <BaseMenu position="bottom-start" width={320} withinPortal>
        <BaseMenu.Target>
          <BaseUnstyledButton
            aria-label={`Preset: ${current.label}`}
            className={classes.presetButton}
          >
            <Dots config={config} />
            <BaseText fw={500} size="sm" truncate>
              {current.label}
              {edited && (
                <BaseText c="dimmed" component="span" fw={400} size="xs">
                  {' '}
                  edited
                </BaseText>
              )}
            </BaseText>
            <IconChevronDown
              aria-hidden
              color="var(--mantine-color-dimmed)"
              size={14}
              style={{ marginInlineStart: 'auto' }}
            />
          </BaseUnstyledButton>
        </BaseMenu.Target>
        <BaseMenu.Dropdown>
          {TEXO_THEME_PRESETS.map((preset) => (
            <BaseMenu.Item
              key={preset.value}
              leftSection={<Dots config={preset.config} />}
              onClick={() => applyPreset(preset.value)}
              rightSection={
                preset.value === tokens.preset ? (
                  <IconCheck
                    aria-hidden
                    color="var(--mantine-color-dimmed)"
                    size={14}
                  />
                ) : null
              }
            >
              <BaseStack gap="2xs">
                <BaseText fw={500} size="sm">
                  {preset.label}
                </BaseText>
                <BaseText c="dimmed" size="xs">
                  {preset.description}
                </BaseText>
              </BaseStack>
            </BaseMenu.Item>
          ))}
        </BaseMenu.Dropdown>
      </BaseMenu>
      <BaseActionIcon
        aria-label="Undo theme"
        disabled={!canUndo}
        onClick={undo}
        variant="subtle"
      >
        <IconArrowBackUp size={16} />
      </BaseActionIcon>
      <BaseActionIcon
        aria-label="Redo theme"
        disabled={!canRedo}
        onClick={redo}
        variant="subtle"
      >
        <IconArrowForwardUp size={16} />
      </BaseActionIcon>
    </div>
  );
}

function TokenRow({
  children,
  overridden,
  onReset,
  token,
}: {
  children: ReactNode;
  overridden: boolean;
  onReset: () => void;
  token: TokenKey;
}) {
  const label = TOKEN_LABELS[token];
  return (
    <BaseStack gap="xs" role="group" aria-label={label}>
      <BaseGroup
        align="flex-start"
        gap="xs"
        justify="space-between"
        wrap="nowrap"
      >
        <BaseStack gap="2xs">
          <BaseText fw={500} size="sm">
            {label}
          </BaseText>
          <BaseText c="dimmed" size="xs">
            {TEXO_TOKEN_DOCS[token]}
          </BaseText>
        </BaseStack>
        {overridden && (
          <BaseTooltip label="Back to the preset's value">
            <BaseActionIcon
              aria-label={`Reset ${label.toLowerCase()}`}
              color="gray"
              onClick={onReset}
              size="sm"
              variant="subtle"
            >
              <IconRestore size={14} />
            </BaseActionIcon>
          </BaseTooltip>
        )}
      </BaseGroup>
      {children}
    </BaseStack>
  );
}

/** One token edited by picking one of its allowed values. */
function SegmentedToken<
  K extends
    | 'colorScheme'
    | 'typeScale'
    | 'density'
    | 'radius'
    | 'shadow'
    | 'surface'
    | 'border'
    | 'neutral'
    | 'headingWeight'
    | 'highlight',
>({ token, values }: { token: K; values: readonly TexoTokenValues[K][] }) {
  const { overridden, reset, set, value } = useToken(token);
  return (
    <TokenRow onReset={reset} overridden={overridden} token={token}>
      <BaseSegmentedControl
        aria-label={TOKEN_LABELS[token]}
        data={values.map((option) => ({
          label: titleCase(option),
          value: option,
        }))}
        fullWidth
        onChange={(next) => {
          const option = values.find((candidate) => candidate === next);
          if (option) set(option);
        }}
        size="xs"
        value={value}
      />
    </TokenRow>
  );
}

function PrimaryColorToken() {
  const { config } = useTexoTheme();
  const { overridden, reset, set, value } = useToken('primaryColor');
  const roles = config.roles[config.colorScheme];
  return (
    <TokenRow onReset={reset} overridden={overridden} token="primaryColor">
      <div
        aria-label="Primary color"
        className={classes.swatches}
        role="radiogroup"
      >
        {TEXO_COLORS.map((color) => (
          <BaseTooltip key={color} label={titleCase(color)}>
            <BaseColorSwatch
              aria-checked={color === value}
              aria-label={titleCase(color)}
              className={classes.swatch}
              color={roles[color].filled}
              component="button"
              onClick={() => set(color)}
              role="radio"
              size={22}
              style={{ color: roles[color].onFilled }}
              withShadow={false}
            >
              {color === value && (
                <IconCheck aria-hidden size={14} stroke={2.5} />
              )}
            </BaseColorSwatch>
          </BaseTooltip>
        ))}
      </div>
    </TokenRow>
  );
}

function ColorDot({ color }: { color: TexoColorName }) {
  const { config } = useTexoTheme();
  return (
    <span
      className={classes.dot}
      style={{ background: config.roles[config.colorScheme][color].filled }}
    />
  );
}

const colorOptions = TEXO_COLORS.map((color) => ({
  label: titleCase(color),
  value: color,
}));
const isColor = (value: string | null): value is TexoColorName =>
  TEXO_COLORS.some((color) => color === value);

function AccentColorsToken() {
  const { overridden, reset, set, value } = useToken('accentColors');
  return (
    <TokenRow onReset={reset} overridden={overridden} token="accentColors">
      <BaseSimpleGrid cols={2} spacing="xs" verticalSpacing="xs">
        {value.map((accent, index) => (
          <BaseSelect
            allowDeselect={false}
            aria-label={`Chart accent ${index + 1}`}
            data={colorOptions}
            key={index}
            leftSection={<ColorDot color={accent} />}
            onChange={(next) => {
              if (!isColor(next)) return;
              const accents: TexoTokenValues['accentColors'] = [...value];
              accents[index] = next;
              set(accents);
            }}
            renderOption={({ option }) => (
              <BaseGroup gap="xs" wrap="nowrap">
                {isColor(option.value) && <ColorDot color={option.value} />}
                <BaseText size="sm">{option.label}</BaseText>
              </BaseGroup>
            )}
            size="xs"
            value={accent}
          />
        ))}
      </BaseSimpleGrid>
    </TokenRow>
  );
}

const fontOptions = TEXO_FONTS.map((font) => ({
  label: TEXO_FONT_STACKS[font].label,
  value: font,
}));
const isFont = (value: string | null): value is TexoFontName =>
  TEXO_FONTS.some((font) => font === value);

function FontToken({ token }: { token: 'font' | 'headingFont' }) {
  const { overridden, reset, set, value } = useToken(token);
  return (
    <TokenRow onReset={reset} overridden={overridden} token={token}>
      <BaseSelect
        allowDeselect={false}
        aria-label={TOKEN_LABELS[token]}
        data={fontOptions}
        onChange={(next) => isFont(next) && set(next)}
        renderOption={({ option }) => (
          <BaseText
            ff={
              isFont(option.value)
                ? TEXO_FONT_STACKS[option.value].stack
                : undefined
            }
            size="sm"
          >
            {option.label}
          </BaseText>
        )}
        styles={{ input: { fontFamily: TEXO_FONT_STACKS[value].stack } }}
        value={value}
      />
    </TokenRow>
  );
}

function ThemeFile() {
  const { tokens } = useTexoTheme();
  return (
    <BaseStack gap="xs">
      <BaseStack gap="2xs">
        <BaseText fw={500} size="sm">
          texo.theme.json
        </BaseText>
        <BaseText c="dimmed" size="xs">
          A preset plus the tokens that differ from it. Read-only: edit the
          tokens instead.
        </BaseText>
      </BaseStack>
      <BaseCodeHighlight
        code={JSON.stringify(tokens, null, 2)}
        language="json"
      />
    </BaseStack>
  );
}

/** The token editor: one control per token, grouped by tab. */
export function ThemeControls({ tab }: { tab: string | null }) {
  return (
    <BaseStack gap="lg">
      {tab === 'colors' && (
        <>
          <SegmentedToken token="colorScheme" values={TEXO_COLOR_SCHEMES} />
          <PrimaryColorToken />
          <AccentColorsToken />
          <SegmentedToken token="surface" values={TEXO_SURFACES} />
          <SegmentedToken token="neutral" values={TEXO_NEUTRALS} />
          <SegmentedToken token="highlight" values={TEXO_HIGHLIGHTS} />
        </>
      )}
      {tab === 'type' && (
        <>
          <FontToken token="font" />
          <FontToken token="headingFont" />
          <SegmentedToken token="typeScale" values={TEXO_TYPE_SCALES} />
          <SegmentedToken token="headingWeight" values={TEXO_HEADING_WEIGHTS} />
        </>
      )}
      {tab === 'layout' && (
        <>
          <SegmentedToken token="density" values={TEXO_DENSITIES} />
          <SegmentedToken token="radius" values={TEXO_RADII} />
          <SegmentedToken token="shadow" values={TEXO_SHADOWS} />
          <SegmentedToken token="border" values={TEXO_BORDERS} />
        </>
      )}
      {tab === 'file' && <ThemeFile />}
    </BaseStack>
  );
}

export const THEME_CONTROL_TABS = [
  { label: 'Colors', value: 'colors' },
  { label: 'Type', value: 'type' },
  { label: 'Layout', value: 'layout' },
  { label: 'File', value: 'file' },
] as const;
