// This machine's side of the local stage (texo dev, texo load, texo watch read it). Optional; these are the defaults.
// An app with real customer rows would point `database` outside the checkout, e.g. '~/app-data/local.sqlite'.
import type { TexoDevConfig } from '@texo/platform';

export default {
  database: '.texo/local.sqlite',
} satisfies TexoDevConfig;
