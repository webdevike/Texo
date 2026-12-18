import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Lib mode writes styles.css without importing it; import it from the entry so the styles come with the package. */
function injectCss(): Plugin {
  return {
    name: 'texo-inject-css',
    enforce: 'post',
    generateBundle(_, bundle) {
      const entry = bundle['index.js'];
      if (entry?.type === 'chunk' && bundle['styles.css'])
        entry.code = `import './styles.css';\n${entry.code}`;
    },
  };
}

/** Library build for publishing: one ES module, every dependency and peer left as an import. */
export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/packages/ai-elements',
  plugins: [react(), injectCss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    lib: {
      entry: { index: 'src/index.ts' },
      formats: ['es'],
      fileName: (_, name) => `${name}.js`,
      cssFileName: 'styles',
    },
    rollupOptions: {
      external: (id) =>
        !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('\0'),
    },
  },
  test: {
    name: 'ai-elements',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./test-setup.ts'],
  },
});
