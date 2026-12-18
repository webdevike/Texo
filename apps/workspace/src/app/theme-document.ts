import { parseTokens, type TexoTokens } from '@texo/tokens';

import { object } from './canvas-document';

/**
 * texo.theme.json in the framed project: the theme tokens the admin last saved,
 * the shape `TexoThemeProvider` takes as `tokens`. The project imports it so the
 * design decision ships with the app, while localStorage stays the live channel
 * between the admin and the frame during a session.
 */
export function validateThemeDocument(value: unknown): asserts value is TexoTokens {
  const parsed = parseTokens(value);
  if (!parsed.ok) throw new Error(`texo.theme.json: ${parsed.errors.join('; ')}`);
}

export const themeFile = {
  endpoint: '/__texo/theme',
  label: 'texo.theme.json',
  validate: validateThemeDocument,
  /**
   * Reads only need a JSON object: the admin parses the tokens itself, so a legacy or
   * invalid file still loads (ignored with a warning) and the next save replaces it.
   */
  validateRead: (value: unknown) => object(value, 'texo.theme.json'),
  optional: true,
};
