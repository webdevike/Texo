// Writes schema.json (the theme file JSON Schema) from the token contract.
import { writeFileSync } from 'node:fs';
import { TEXO_TOKENS_SCHEMA } from '../src/validate.ts';

writeFileSync(
  new URL('../schema.json', import.meta.url),
  JSON.stringify(TEXO_TOKENS_SCHEMA, null, 2) + '\n',
);
