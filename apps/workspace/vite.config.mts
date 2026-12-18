/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { projectFiles } from './tools/project-files';
import { chatThreads } from './tools/chat-plugin';
import { previewApp } from './tools/preview-plugin';
import { projectComponents } from './tools/project-components';

export default defineConfig(({ mode }) => ({
  root: import.meta.dirname,
  cacheDir: './node_modules/.vite/workspace',
  server: {
    port: 4200,
    host: 'localhost',
  },
  preview: {
    port: 4300,
    host: 'localhost',
  },
  // The dev-server plugins (file endpoints, chat agents, the preview app) are not part of
  // unit tests and keep vitest's server from closing.
  plugins: [
    react(),
    ...(mode === 'test' ? [] : [projectFiles(), chatThreads(), previewApp()]),
    projectComponents(),
  ],
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  test: {
    name: 'workspace',
    watch: false,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    reporters: ['default'],
  },
}));
