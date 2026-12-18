import { useEffect, useRef } from 'react';
import { parseTokens, type TexoTokens } from '@texo/tokens';

import { useTexoTheme } from './texo-theme-provider';

/**
 * The workspace persists the framed app's theme tokens under this localStorage key. Apps framed
 * under the same origin read it at boot and follow edits live through `storage` events.
 */
export const TEXO_THEME_KEY = 'texo.theme';

/** Saved tokens; undefined when absent, invalid, or on the server. */
export function readTexoTheme(): TexoTokens | undefined {
  if (typeof localStorage === 'undefined') return undefined;
  try {
    const parsed = parseTokens(
      JSON.parse(localStorage.getItem(TEXO_THEME_KEY) ?? 'null'),
    );
    return parsed.ok ? parsed.tokens : undefined;
  } catch {
    return undefined;
  }
}

export function writeTexoTheme(tokens: TexoTokens) {
  localStorage.setItem(TEXO_THEME_KEY, JSON.stringify(tokens));
}

/**
 * Follows the workspace's saved theme. Applies it after mount (so server-rendered markup stays
 * deterministic) and on every later `storage` event.
 */
export function TexoThemeSync() {
  const { setTokens } = useTexoTheme();
  // setTokens is recreated per render; applying on mount must not re-trigger.
  const update = useRef(setTokens);
  update.current = setTokens;
  useEffect(() => {
    const apply = () => {
      const next = readTexoTheme();
      if (next)
        update.current((current) =>
          JSON.stringify(current) === JSON.stringify(next) ? current : next,
        );
    };
    apply();
    const onStorage = (event: StorageEvent) => {
      if (event.key === TEXO_THEME_KEY) apply();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  return null;
}
