import { TEXO_DEFAULT_TOKENS, resolveTokens } from '@texo/tokens';
import { toMantineTheme } from '@texo/tokens/mantine';

import { createTheme } from './mantine';

/** Mantine theme of the default tokens (Crisp), for `BaseProvider` used without `TexoThemeProvider`. */
export const theme = createTheme(
  toMantineTheme(resolveTokens(TEXO_DEFAULT_TOKENS)),
);
