import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const CSS_FILE = 'texo-ui.css';

/**
 * Lib mode emits one CSS file but does not import it from the entry chunk.
 * Prepend the import to the main entry so `import '@texo/ui'` pulls the styles
 * in on its own. Adapter entries import the main entry's chunks, not the CSS.
 */
function injectCss(): Plugin {
  return {
    name: 'texo-inject-css',
    enforce: 'post',
    generateBundle(_, bundle) {
      const entry = bundle['index.js'];
      if (entry?.type === 'chunk' && bundle[CSS_FILE]) {
        entry.code = `import './${CSS_FILE}';\n${entry.code}`;
      }
    },
  };
}

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/packages/ui',
  plugins: [react(), injectCss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    cssMinify: false,
    minify: false,
    lib: {
      entry: {
        index: 'src/index.ts',
        'tanstack-start/index': 'src/tanstack-start/index.tsx',
        'tanstack-start/vite': 'src/tanstack-start/vite.ts',
        'next/index': 'src/next/index.tsx',
        'next/config': 'src/next/config.ts',
        'spec/lang': 'src/spec/lang.ts',
      },
      formats: ['es'] as const,
      fileName: (_, name) => `${name}.js`,
      cssFileName: CSS_FILE.replace(/\.css$/, ''),
    },
    rollupOptions: {
      // Everything that is not a relative or absolute path is a peer dependency,
      // including Mantine's stylesheet imports which stay as side-effect imports.
      // Workspace packages (@texo/tokens) are bundled in: the release ships one package.
      external: (id) =>
        !id.startsWith('.') &&
        !id.startsWith('/') &&
        !id.startsWith('\0') &&
        !id.startsWith('@texo/'),
      output: {
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
  },
  test: {
    name: 'ui',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./test-setup.ts'],
    reporters: ['default'],
  },
}));
