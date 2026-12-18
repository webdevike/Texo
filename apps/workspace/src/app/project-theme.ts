import {
  TEXO_DEFAULT_TOKENS,
  parseTokens,
  type TexoTokens,
} from '@texo/tokens';

import { themeFile } from './theme-document';

/**
 * Persists the admin's theme tokens into the framed project's texo.theme.json
 * through tools/project-files.ts. Revision-checked like the other project files;
 * on a conflict (edited on disk meanwhile) the latest revision is fetched and the
 * save retried once, since the admin is the theme's editor.
 */
export type ProjectTheme = {
  /** The file's JSON as found on disk (null when absent); not yet validated. */
  document: unknown;
  save: (tokens: TexoTokens) => void;
};

type Loaded = { document: unknown; revision: string };

/**
 * The theme the admin boots with: the project's texo.theme.json wins over the
 * session's localStorage. A legacy (`{ config, preset }`) or otherwise invalid
 * file is ignored with a warning and the admin starts from the default preset; the next save
 * replaces the file with tokens.
 */
export function bootTokens(
  project: ProjectTheme | null,
  stored: TexoTokens | undefined,
): TexoTokens {
  if (project?.document == null) return stored ?? TEXO_DEFAULT_TOKENS;
  const parsed = parseTokens(project.document);
  if (parsed.ok) return parsed.tokens;
  console.warn(
    `${themeFile.label} is not a valid token set and was ignored (${parsed.errors.join('; ')}). Starting from the default preset; the next theme change rewrites the file.`,
  );
  return TEXO_DEFAULT_TOKENS;
}

async function fetchTheme(): Promise<Loaded | null> {
  const response = await fetch(themeFile.endpoint, { cache: 'no-store' });
  if (response.status === 404) return null;
  const data = (await response.json()) as Partial<Loaded> & { error?: string };
  if (!response.ok || typeof data.revision !== 'string')
    throw new Error(
      data.error ?? `${themeFile.label} request failed (${response.status}).`,
    );
  return { document: data.document ?? null, revision: data.revision };
}

async function putTheme(tokens: TexoTokens, revision: string) {
  return fetch(themeFile.endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-texo-editor': '1' },
    body: JSON.stringify({ document: tokens, revision }),
  });
}

/** null when the workspace is not framing a project. */
export async function loadProjectTheme(): Promise<ProjectTheme | null> {
  let loaded: Loaded | null;
  try {
    loaded = await fetchTheme();
  } catch (error) {
    console.error(error);
    return null;
  }
  if (!loaded) return null;
  let revision = loaded.revision;
  let pending: TexoTokens | null = null;
  let timer: number | undefined;
  let saving: Promise<void> = Promise.resolve();

  const flush = () => {
    const tokens = pending;
    pending = null;
    if (!tokens) return;
    saving = saving
      .then(async () => {
        let response = await putTheme(tokens, revision);
        if (response.status === 409) {
          const latest = await fetchTheme();
          if (latest) {
            revision = latest.revision;
            response = await putTheme(tokens, revision);
          }
        }
        const data = (await response.json()) as {
          revision?: string;
          error?: string;
        };
        if (!response.ok || typeof data.revision !== 'string')
          throw new Error(data.error ?? `Could not save ${themeFile.label}.`);
        revision = data.revision;
      })
      .catch((error: unknown) => console.error(error));
  };

  return {
    document: loaded.document,
    save(tokens) {
      pending = tokens;
      clearTimeout(timer);
      timer = window.setTimeout(flush, 400);
    },
  };
}
