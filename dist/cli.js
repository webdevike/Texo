#!/usr/bin/env node

// packages/cli/src/texo.mts
import { readFileSync } from "node:fs";

// packages/tokens/src/contract.ts
var TEXO_PRESETS = ["calm", "bold", "fun", "compact", "dark"];
var TEXO_COLOR_SCHEMES = ["light", "dark"];
var TEXO_COLORS = [
  "blue",
  "indigo",
  "violet",
  "grape",
  "pink",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "teal",
  "cyan"
];
var TEXO_FONTS = ["system", "inter", "nunito", "space-grotesk", "fraunces", "jetbrains-mono"];
var TEXO_TYPE_SCALES = ["small", "default", "large"];
var TEXO_DENSITIES = ["compact", "comfortable", "spacious"];
var TEXO_RADII = ["none", "small", "medium", "large", "round"];
var TEXO_SHADOWS = ["none", "subtle", "soft", "lifted"];
var TEXO_SURFACES = ["plain", "tinted"];
var TEXO_BORDERS = ["hairline", "strong"];
var TEXO_TOKEN_VALUES = {
  preset: TEXO_PRESETS,
  colorScheme: TEXO_COLOR_SCHEMES,
  primaryColor: TEXO_COLORS,
  accentColors: TEXO_COLORS,
  font: TEXO_FONTS,
  headingFont: TEXO_FONTS,
  typeScale: TEXO_TYPE_SCALES,
  density: TEXO_DENSITIES,
  radius: TEXO_RADII,
  shadow: TEXO_SHADOWS,
  surface: TEXO_SURFACES,
  border: TEXO_BORDERS
};
var TEXO_TOKEN_DOCS = {
  preset: "Starting point; every other token defaults to the preset's value.",
  colorScheme: "Light or dark UI.",
  primaryColor: "Brand color: buttons, links, active states, the first chart series.",
  accentColors: "Exactly four colors for chart series after the primary.",
  font: "Body text font.",
  headingFont: "Title font.",
  typeScale: "Font sizes for text and titles.",
  density: "Spacing scale plus table and sidebar row heights.",
  radius: "Corner rounding of cards, inputs and buttons.",
  shadow: "Elevation of overlays and shadow props; cards stay flat.",
  surface: "Plain neutral surfaces, or surfaces tinted with the primary color.",
  border: "Border weight of cards, inputs and tables."
};

// packages/tokens/src/validate.ts
var list = (values) => values.map((v) => `"${v}"`).join(", ");
function parseTokens(input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: ['Theme must be an object like {"preset": "calm"}.'] };
  }
  const errors = [];
  const record = input;
  if (!("preset" in record))
    errors.push(`"preset" is required: one of ${list(TEXO_TOKEN_VALUES.preset)}.`);
  for (const [key, value] of Object.entries(record)) {
    if (!(key in TEXO_TOKEN_VALUES)) {
      errors.push(`Unknown token "${key}". Tokens: ${list(Object.keys(TEXO_TOKEN_VALUES))}.`);
      continue;
    }
    const allowed = TEXO_TOKEN_VALUES[key];
    if (key === "accentColors") {
      if (!Array.isArray(value) || value.length !== 4 || value.some((v) => !allowed.includes(v))) {
        errors.push(`"accentColors" must be 4 of ${list(allowed)}.`);
      }
    } else if (!allowed.includes(value)) {
      errors.push(`"${key}" is ${JSON.stringify(value)}; allowed: ${list(allowed)}.`);
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, tokens: record };
}
var TEXO_TOKENS_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://github.com/webdevike/Texo/packages/tokens/schema.json",
  title: "Texo theme tokens",
  type: "object",
  additionalProperties: false,
  required: ["preset"],
  properties: Object.fromEntries(Object.entries(TEXO_TOKEN_VALUES).map(([key, values]) => [
    key,
    key === "accentColors" ? { description: TEXO_TOKEN_DOCS.accentColors, type: "array", minItems: 4, maxItems: 4, items: { enum: values } } : { description: TEXO_TOKEN_DOCS[key], enum: values }
  ]))
};

// packages/cli/src/init.ts
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
var DEFAULT_UI_SPEC = "github:webdevike/Texo#ui-v0.3.0";
var MANTINE = "9.9.1";
function packageJson(name, ui) {
  const mantine = ["carousel", "charts", "code-highlight", "core", "dates", "dropzone", "form", "hooks", "modals", "notifications", "spotlight"];
  return {
    name,
    private: true,
    version: "0.0.0",
    type: "module",
    scripts: {
      dev: "vite",
      build: "tsc --noEmit && vite build",
      preview: "vite preview --port 4173 --strictPort",
      typecheck: "tsc --noEmit",
      lint: "eslint .",
      quality: "texo-quality http://localhost:4173",
      check: "npm run typecheck && npm run lint && texo theme && npm run build"
    },
    dependencies: {
      "@texo/ui": ui,
      ...Object.fromEntries(mantine.map((p) => [`@mantine/${p}`, MANTINE])),
      "@dnd-kit/core": "^6.3.1",
      "@dnd-kit/sortable": "^10.0.0",
      "@dnd-kit/utilities": "^3.2.2",
      "@tabler/icons-react": "^3.59.0",
      "@tanstack/react-virtual": "^3.14.11",
      dayjs: "^1.11.23",
      "embla-carousel": "^8.6.0",
      "embla-carousel-react": "^8.6.0",
      react: "^19.3.1",
      "react-dom": "^19.3.1",
      "react-markdown": "^10.1.0",
      recharts: "^3.11.3",
      "remark-gfm": "^4.0.1"
    },
    devDependencies: {
      "@types/react": "^19.3.4",
      "@types/react-dom": "^19.3.0",
      "@typescript-eslint/parser": "^8.76.0",
      "@vitejs/plugin-react": "^6.3.1",
      eslint: "^9.39.5",
      playwright: "^1.66.1",
      typescript: "~6.0.3",
      vite: "^8.4.4"
    }
  };
}
var FILES = {
  "tsconfig.json": JSON.stringify({
    compilerOptions: {
      target: "es2022",
      module: "esnext",
      moduleResolution: "bundler",
      lib: ["es2023", "dom", "dom.iterable"],
      jsx: "react-jsx",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      resolveJsonModule: true,
      types: ["vite/client"]
    },
    include: ["src"]
  }, null, 2),
  "vite.config.ts": `import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
});
`,
  "eslint.config.js": `import texo from '@texo/ui/eslint';

// Texo guardrails: only @texo/ui, Mantine, Tabler icons and your API client may be imported;
// no raw colors or pixel values (use theme tokens); no raw HTML, scripts or foreign network calls.
// Add your API client module to \`api\` (for example ['@acme/api']).
// They cover everything under src/ except the app's bootstrap (src/main.tsx).
export default [{ ignores: ['dist'] }, ...texo.recommended({ api: [], files: ['src/**/*.{ts,tsx}'], ignores: ['src/main.tsx'] })];
`,
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Texo app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  "src/theme.json": `${JSON.stringify({ preset: "calm" }, null, 2)}
`,
  "src/main.tsx": `import { TexoThemeProvider, parseTokens, BaseContainer } from '@texo/ui';
import { createRoot } from 'react-dom/client';

import Home from './pages/Home';
import theme from './theme.json';

// The theme file holds tokens only ({ "preset": "fun", "primaryColor": "orange", ... }).
const tokens = parseTokens(theme);
if (!tokens.ok) throw new Error(\`src/theme.json: \${tokens.errors.join(' ')}\`);

createRoot(document.getElementById('root')!).render(
  <TexoThemeProvider tokens={tokens.tokens}>
    <BaseContainer size="lg" py="xl">
      <Home />
    </BaseContainer>
  </TexoThemeProvider>,
);
`,
  "src/pages/Home.tsx": `import { IconPlus } from '@tabler/icons-react';
import { BaseButton, TexoKpiRow, TexoPageShell, TexoSection, TexoTableView } from '@texo/ui';

const orders = [
  { id: 1, date: '2026-12-15', customer: 'Northwind Fleet', status: 'Paid', total: 1840 },
  { id: 2, date: '2026-12-14', customer: 'Metro Express', status: 'Open', total: 920.5 },
  { id: 3, date: '2026-12-12', customer: 'Harbor Logistics', status: 'Paid', total: 2310 },
];

export default function Home() {
  return (
    <TexoPageShell
      title="Orders"
      description="Sample data. Replace it with your API client."
      actions={<BaseButton leftSection={<IconPlus size={16} />}>New order</BaseButton>}
    >
      <TexoKpiRow
        items={[
          { label: 'Revenue', value: 5070.5, format: 'currency', delta: 0.08 },
          { label: 'Open orders', value: 1, format: 'integer' },
        ]}
      />
      <TexoSection title="Recent orders" variant="plain">
        <TexoTableView
          rows={orders}
          noun="order"
          search={['customer']}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'customer', label: 'Customer' },
            { key: 'status', label: 'Status' },
            { key: 'total', label: 'Total', format: 'currency' },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
`,
  "AGENTS.md": `# Building pages in this app

This app is built from Texo. Before writing or changing a page:

1. Read \`node_modules/@texo/ui/manifest.json\` (about 10k tokens): the rules, the theme tokens and
   every component with its purpose and key props. Then read
   \`node_modules/@texo/ui/components/<Name>.json\` for each component you use: full props, do/don't
   and a complete example. Use only what they list; do not guess props.
2. Pages live in \`src/pages/\` and import only \`@texo/ui\`, \`@tabler/icons-react\` and the app's
   API client. \`npm run lint\` enforces it (no raw colors or pixel values, no raw HTML, no fetch).
3. The look changes only through \`src/theme.json\` (tokens, schema in
   \`node_modules/@texo/ui/tokens.schema.json\`). "Make it fun" is \`{"preset": "fun"}\` plus copy.
4. Check before you finish: \`npm run check\`, then \`npm run preview\` and \`npm run quality\`
   (overlaps, clipped text, contrast, spacing) must report 0 errors.
`,
  "texo.json": `${JSON.stringify({ url: "http://localhost:5173" }, null, 2)}
`,
  ".gitignore": `node_modules
dist
.texo
`
};
function initApp(dir, options = {}) {
  const target = resolve(dir);
  if (existsSync(target) && readdirSync(target).length)
    throw new Error(`${target} is not empty`);
  const name = options.name ?? basename(target).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const files = {
    ...FILES,
    "package.json": `${JSON.stringify(packageJson(name, options.ui ?? DEFAULT_UI_SPEC), null, 2)}
`
  };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(target, path)), { recursive: true });
    writeFileSync(join(target, path), content.endsWith(`
`) ? content : `${content}
`);
  }
  return Object.keys(files).sort();
}

// packages/cli/src/texo.mts
var [command, ...args] = process.argv.slice(2);
var flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};
if (command === "init") {
  const ui = flag("ui") ?? DEFAULT_UI_SPEC;
  const name = flag("name");
  const [dir] = args;
  if (!dir) {
    console.error("usage: texo init <dir> [--ui <npm spec>] [--name <package name>]");
    process.exit(2);
  }
  try {
    const files = initApp(dir, { ui, name });
    console.log(`Created ${dir} (${files.length} files, @texo/ui ${ui}).
Next: cd ${dir} && npm install && npm run dev`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
} else if (command === "theme") {
  const file = args[0] ?? "src/theme.json";
  const result = parseTokens(JSON.parse(readFileSync(file, "utf8")));
  if (result.ok)
    console.log(`${file}: valid theme tokens`);
  else {
    console.error(`${file}:
  ${result.errors.join(`
  `)}`);
    process.exit(1);
  }
} else if (command === "dev") {
  const { spawn } = await import("node:child_process");
  const workspace = new URL("../../../apps/workspace/tools/texo.mts", import.meta.url).pathname;
  spawn(process.execPath, [workspace, "dev", ...args], { stdio: "inherit" }).on("exit", (code) => process.exit(code ?? 0));
} else {
  console.error("usage: texo init <dir> | texo theme [file] | texo dev [path]");
  process.exit(2);
}
