import { defineConfig } from 'vite';
import { resolve } from 'path';

// En local : base = '/'
// Sur GitLab Pages : base = '/<nom-du-dépôt>/' (injecté via VITE_BASE_URL dans la CI)
const base = process.env.VITE_BASE_URL ?? '/';

export default defineConfig({
  base,
  resolve: {
    alias: {
      phaser: resolve(__dirname, 'src/phaser-global.js'),
    },
  },
  server: {
    open: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'],
        },
      },
    },
  },
});
