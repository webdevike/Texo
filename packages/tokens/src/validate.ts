import {
  TEXO_TOKEN_DOCS,
  TEXO_TOKEN_VALUES,
  type TexoTokens,
} from './contract';

export type TexoTokensResult =
  | { ok: true; tokens: TexoTokens }
  | { ok: false; errors: string[] };

const list = (values: readonly string[]) =>
  values.map((v) => `"${v}"`).join(', ');

/**
 * Checks an untrusted theme file. Errors name the token and its allowed values, so an agent can
 * fix its own output. Unknown keys are errors: there is no way to set a raw value.
 */
export function parseTokens(input: unknown): TexoTokensResult {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return {
      ok: false,
      errors: ['Theme must be an object like {"preset": "crisp"}.'],
    };
  }
  const errors: string[] = [];
  const record = input as Record<string, unknown>;
  if (!('preset' in record))
    errors.push(
      `"preset" is required: one of ${list(TEXO_TOKEN_VALUES.preset)}.`,
    );
  for (const [key, value] of Object.entries(record)) {
    if (!(key in TEXO_TOKEN_VALUES)) {
      errors.push(
        `Unknown token "${key}". Tokens: ${list(Object.keys(TEXO_TOKEN_VALUES))}.`,
      );
      continue;
    }
    const allowed = TEXO_TOKEN_VALUES[
      key as keyof typeof TEXO_TOKEN_VALUES
    ] as readonly string[];
    if (key === 'accentColors') {
      if (
        !Array.isArray(value) ||
        value.length !== 4 ||
        value.some((v) => !allowed.includes(v as string))
      ) {
        errors.push(`"accentColors" must be 4 of ${list(allowed)}.`);
      }
    } else if (!allowed.includes(value as string)) {
      errors.push(
        `"${key}" is ${JSON.stringify(value)}; allowed: ${list(allowed)}.`,
      );
    }
  }
  return errors.length
    ? { ok: false, errors }
    : { ok: true, tokens: record as TexoTokens };
}

/** JSON Schema (draft 2020-12) of a theme file, generated from the same contract. */
export const TEXO_TOKENS_SCHEMA = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://github.com/webdevike/Texo/packages/tokens/schema.json',
  title: 'Texo theme tokens',
  type: 'object',
  additionalProperties: false,
  required: ['preset'],
  properties: Object.fromEntries(
    Object.entries(TEXO_TOKEN_VALUES).map(([key, values]) => [
      key,
      key === 'accentColors'
        ? {
            description: TEXO_TOKEN_DOCS.accentColors,
            type: 'array',
            minItems: 4,
            maxItems: 4,
            items: { enum: values },
          }
        : {
            description: TEXO_TOKEN_DOCS[key as keyof typeof TEXO_TOKEN_DOCS],
            enum: values,
          },
    ]),
  ),
} as const;
