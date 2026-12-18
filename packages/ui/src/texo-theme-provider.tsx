import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  TEXO_DEFAULT_TOKENS,
  TEXO_PRESET_DEFINITIONS,
  TEXO_PRESETS,
  resolveTokens,
  type TexoColorScheme,
  type TexoPresetName,
  type TexoThemeConfig,
  type TexoTokens,
} from '@texo/tokens';
import { toMantineCssVariables, toMantineTheme } from '@texo/tokens/mantine';

import {
  BaseAvatar,
  BaseBadge,
  BaseCard,
  BaseCheckbox,
  BaseColorInput,
  BaseCombobox,
  BaseInputBase,
  BaseMenu,
  BasePaper,
  BaseSelect,
  BaseSpotlight,
  BaseTextarea,
  BaseTextInput,
} from './components';
import componentClasses from './theme-components.module.css';
import { BaseProvider } from './provider';
import {
  ColorSchemeScript,
  DatesProvider,
  ModalsProvider,
  Notifications,
  type MantineColorScheme,
  type MantineColorSchemeManager,
  type MantineThemeOverride,
} from './mantine';

/**
 * Inline <head> script for server-rendered apps: sets the color scheme before
 * hydration so the first paint matches the provider's scheme. Not a visual
 * component, hence no Base* alias (the gallery renders those).
 */
export const TexoColorSchemeScript = ColorSchemeScript;

export interface TexoThemePreset {
  value: TexoPresetName;
  label: string;
  description: string;
  tokens: TexoTokens;
  config: TexoThemeConfig;
}

/** The named presets, resolved, for pickers. */
export const TEXO_THEME_PRESETS: TexoThemePreset[] = TEXO_PRESETS.map(
  (name) => ({
    value: name,
    label: TEXO_PRESET_DEFINITIONS[name].label,
    description: TEXO_PRESET_DEFINITIONS[name].description,
    tokens: { preset: name },
    config: resolveTokens({ preset: name }),
  }),
);

interface ThemeHistory {
  future: TexoTokens[];
  past: TexoTokens[];
  present: TexoTokens;
}

export interface TexoThemeContextValue {
  /** The theme file: a preset plus the tokens that differ from it. */
  tokens: TexoTokens;
  /** What the tokens resolve to (read-only; change tokens instead). */
  config: TexoThemeConfig;
  /** Commits a new token set (undoable); `onChange` persists it. */
  setTokens: (update: (tokens: TexoTokens) => TexoTokens) => void;
  /** Starts over from a preset, dropping overrides. */
  applyPreset: (preset: TexoPresetName) => void;
  setColorScheme: (scheme: TexoColorScheme) => void;
  canRedo: boolean;
  canUndo: boolean;
  redo: () => void;
  undo: () => void;
}

const TexoThemeContext = createContext<TexoThemeContextValue | null>(null);

/**
 * The root of a Texo app: the Mantine theme from the tokens plus dates, modals and notifications,
 * so `baseModals.open*` and `baseNotifications.show` work anywhere below it.
 */
export interface TexoThemeProviderProps {
  children: ReactNode;
  /** Theme to start from (the app's theme file). Absent = `TEXO_DEFAULT_TOKENS` (`{ preset: 'crisp' }`). */
  tokens?: TexoTokens;
  /** Fires on every committed change (not the seed) so a host can persist it. */
  onChange?: (tokens: TexoTokens) => void;
  /**
   * Renders the toast container (default true). Toasts share one store per page, so when several providers mount
   * on one page (an app shell and the pages it hosts), only one of them should render it.
   */
  notifications?: boolean;
}

const componentThemes: MantineThemeOverride['components'] = {
  Badge: BaseBadge.extend({ classNames: { root: componentClasses.badge } }),
  // Mantine overlaps grouped avatars by the `sm` spacing token, which grows with roomy presets until it
  // hides the initials; a fixed 8px overlap keeps them readable in every preset.
  AvatarGroup: BaseAvatar.Group.extend({ defaultProps: { spacing: 8 } }),
  Card: BaseCard.extend({ classNames: { root: componentClasses.card } }),
  Paper: BasePaper.extend({ classNames: { root: componentClasses.paper } }),
  Checkbox: BaseCheckbox.extend({
    classNames: { input: componentClasses.checkboxInput },
  }),
  ColorInput: BaseColorInput.extend({
    classNames: { input: componentClasses.input },
  }),
  InputBase: BaseInputBase.extend({
    classNames: { input: componentClasses.input },
  }),
  Menu: BaseMenu.extend({
    classNames: {
      dropdown: componentClasses.popover,
      item: componentClasses.menuItem,
      itemSection: componentClasses.menuItemSection,
      label: componentClasses.menuLabel,
      divider: componentClasses.menuDivider,
    },
  }),
  Combobox: BaseCombobox.extend({
    classNames: {
      dropdown: componentClasses.popover,
      option: componentClasses.comboboxOption,
      groupLabel: componentClasses.comboboxGroupLabel,
    },
  }),
  Spotlight: BaseSpotlight.extend({
    classNames: {
      content: componentClasses.spotlightContent,
      search: componentClasses.spotlightSearch,
      actionsList: componentClasses.spotlightActionsList,
      action: componentClasses.spotlightAction,
      actionSection: componentClasses.spotlightActionSection,
      actionsGroup: componentClasses.spotlightActionsGroup,
      empty: componentClasses.spotlightEmpty,
      footer: componentClasses.spotlightFooter,
    },
  }),
  Select: BaseSelect.extend({ classNames: { input: componentClasses.input } }),
  Textarea: BaseTextarea.extend({
    classNames: { input: componentClasses.input },
  }),
  TextInput: BaseTextInput.extend({
    classNames: { input: componentClasses.input },
  }),
};

/**
 * Mantine's color scheme, stored in the tokens: `useMantineColorScheme().setColorScheme` (a header
 * toggle) commits `colorScheme` like any other token, so it persists through `onChange` instead of
 * being overridden by the theme.
 */
function useTokenColorSchemeManager(
  scheme: TexoColorScheme,
  setScheme: (scheme: TexoColorScheme) => void,
) {
  const current = useRef(scheme);
  current.current = scheme;
  const set = useRef(setScheme);
  set.current = setScheme;
  const listener = useRef<((scheme: MantineColorScheme) => void) | null>(null);
  const manager = useMemo<MantineColorSchemeManager>(
    () => ({
      get: () => current.current,
      set: (value) => {
        const next: TexoColorScheme =
          value === 'auto'
            ? typeof window !== 'undefined' &&
              window.matchMedia?.('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light'
            : value;
        if (next !== current.current) set.current(next);
      },
      subscribe: (onUpdate) => {
        listener.current = onUpdate;
      },
      unsubscribe: () => {
        listener.current = null;
      },
      clear: () => undefined,
    }),
    [],
  );
  useEffect(() => {
    listener.current?.(scheme);
  }, [scheme]);
  return manager;
}

export function TexoThemeProvider({
  children,
  tokens,
  onChange,
  notifications = true,
}: TexoThemeProviderProps) {
  const [history, setHistory] = useState<ThemeHistory>({
    future: [],
    past: [],
    present: tokens ?? TEXO_DEFAULT_TOKENS,
  });
  const seeded = useRef(true);
  const change = useRef(onChange);
  change.current = onChange;
  useEffect(() => {
    if (seeded.current) {
      seeded.current = false;
      return;
    }
    change.current?.(history.present);
  }, [history.present]);

  const config = useMemo(
    () => resolveTokens(history.present),
    [history.present],
  );

  const value = useMemo<TexoThemeContextValue>(() => {
    const commit = (update: (tokens: TexoTokens) => TexoTokens) =>
      setHistory((current) => {
        const next = update(current.present);
        return next === current.present
          ? current
          : {
              future: [],
              past: [...current.past, current.present],
              present: next,
            };
      });
    return {
      tokens: history.present,
      config,
      setTokens: commit,
      applyPreset: (preset) => commit(() => ({ preset })),
      setColorScheme: (colorScheme) =>
        commit((current) =>
          resolveTokens(current).colorScheme === colorScheme
            ? current
            : { ...current, colorScheme },
        ),
      canRedo: history.future.length > 0,
      canUndo: history.past.length > 0,
      undo: () =>
        setHistory((current) => {
          const previous = current.past.at(-1);
          return previous
            ? {
                future: [current.present, ...current.future],
                past: current.past.slice(0, -1),
                present: previous,
              }
            : current;
        }),
      redo: () =>
        setHistory((current) => {
          const next = current.future[0];
          return next
            ? {
                future: current.future.slice(1),
                past: [...current.past, current.present],
                present: next,
              }
            : current;
        }),
    };
  }, [history, config]);

  const manager = useTokenColorSchemeManager(
    config.colorScheme,
    value.setColorScheme,
  );
  const themeOverride = useMemo<MantineThemeOverride>(
    () => ({ ...toMantineTheme(config), components: componentThemes }),
    [config],
  );
  const cssVariablesResolver = useMemo(
    () => toMantineCssVariables(config),
    [config],
  );

  return (
    <TexoThemeContext.Provider value={value}>
      <BaseProvider
        colorSchemeManager={manager}
        defaultColorScheme={config.colorScheme}
        cssVariablesResolver={cssVariablesResolver}
        themeOverride={themeOverride}
      >
        <DatesProvider settings={{ locale: 'en' }}>
          <ModalsProvider>
            {notifications && <Notifications position="bottom-right" />}
            {children}
          </ModalsProvider>
        </DatesProvider>
      </BaseProvider>
    </TexoThemeContext.Provider>
  );
}

export function useTexoTheme() {
  const context = useContext(TexoThemeContext);
  if (!context)
    throw new Error('useTexoTheme must be used within TexoThemeProvider');
  return context;
}
