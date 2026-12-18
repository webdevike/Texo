import { StrictMode } from 'react';
import {
  BaseCodeHighlightAdapterProvider,
  TexoThemeProvider,
  createBaseShikiAdapter,
  readTexoTheme,
  writeTexoTheme,
  type TexoTokens,
} from '@texo/ui';
import { BrowserRouter } from 'react-router-dom';
import * as ReactDOM from 'react-dom/client';
import App from './app/app';
import { bootTokens, loadProjectTheme } from './app/project-theme';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

// Loaded on demand: shiki's grammars and wasm are large and only needed once code renders.
const shikiAdapter = createBaseShikiAdapter(async () => {
  const { createHighlighter } = await import('shiki');
  return createHighlighter({
    langs: [
      'tsx',
      'ts',
      'jsx',
      'js',
      'css',
      'json',
      'bash',
      'markdown',
      'diff',
      'html',
    ],
    themes: [],
  });
});

async function boot() {
  // The framed project's texo.theme.json is the source of truth when present;
  // localStorage carries the live theme to the frame during a session.
  const project = await loadProjectTheme();
  const tokens = bootTokens(project, readTexoTheme());
  writeTexoTheme(tokens);
  const onThemeChange = (next: TexoTokens) => {
    writeTexoTheme(next);
    project?.save(next);
  };

  root.render(
    <StrictMode>
      <TexoThemeProvider tokens={tokens} onChange={onThemeChange}>
        <BaseCodeHighlightAdapterProvider adapter={shikiAdapter}>
          <BrowserRouter
            future={{ v7_relativeSplatPath: true, v7_startTransition: true }}
          >
            <App />
          </BrowserRouter>
        </BaseCodeHighlightAdapterProvider>
      </TexoThemeProvider>
    </StrictMode>,
  );
}

void boot();
