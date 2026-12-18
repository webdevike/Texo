import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: import.meta.dirname,
  server: { port: 4400, host: 'localhost', strictPort: true },
  preview: { port: 4401, host: 'localhost', strictPort: true },
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 6000,
    rollupOptions: {
      input: {
        catalog: 'index.html',
        'agent-page': 'agent-page.html',
        stream: 'stream.html',
      },
    },
  },
});
