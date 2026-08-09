// @ts-nocheck
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createPersistApi } from './server/persist.mjs';

function persistPlugin() {
  return {
    name: 'cfa-persist-api',
    configureServer(server) {
      server.middlewares.use(createPersistApi());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createPersistApi());
    },
  };
}

export default defineConfig({
  plugins: [react(), persistPlugin()],
  server: {
    host: true,
    port: 5173,
  },
});
