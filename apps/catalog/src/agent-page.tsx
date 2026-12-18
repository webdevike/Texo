/**
 * Renders a page an agent wrote (proof/blind-test/<attempt>/Page.tsx) under its own theme.json, for the
 * blind agent test: `/agent-page.html?attempt=attempt-1`.
 */
import { BaseContainer, TexoThemeProvider, parseTokens } from '@texo/ui';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

const pages = import.meta.glob<ComponentType>(
  '../proof/blind-test/*/Page.tsx',
  { eager: true, import: 'default' },
);
const themes = import.meta.glob<unknown>('../proof/blind-test/*/theme.json', {
  eager: true,
  import: 'default',
});

const attempt =
  new URLSearchParams(location.search).get('attempt') ?? 'attempt-1';
const Page = pages[`../proof/blind-test/${attempt}/Page.tsx`];
// Same as a `texo init` app's src/main.tsx: an invalid theme file stops the app.
const tokens = parseTokens(themes[`../proof/blind-test/${attempt}/theme.json`]);
if (!tokens.ok) throw new Error(`theme.json: ${tokens.errors.join(' ')}`);

createRoot(document.getElementById('root')!).render(
  Page ? (
    // The same frame `texo init` apps give their pages (src/main.tsx).
    <TexoThemeProvider tokens={tokens.tokens}>
      <BaseContainer size="lg" py="xl">
        <Page />
      </BaseContainer>
    </TexoThemeProvider>
  ) : (
    <p>No page for {attempt}</p>
  ),
);
