import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import stats from './api/stats.js';

// Serves /api/stats locally; on Vercel the file in api/ does it.
const serveStats = (server) => void server.middlewares.use('/api/stats', stats);

export default defineConfig({
  // Keep the flags as separate files, so only the ones on screen are downloaded.
  build: { assetsInlineLimit: 0 },
  plugins: [react(), { name: 'api', configureServer: serveStats, configurePreviewServer: serveStats }],
});
