import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  server: {
    host: true,
    port: 5173
  },
  build: {
    outDir: 'dist',
    assetsDir: 'bundle',
    sourcemap: false,
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        arpg: resolve(process.cwd(), 'arpg.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('pixi.js') || id.includes('@pixi')) return 'vendor-pixi';
            if (id.includes('/three/')) return 'vendor-three';
            return 'vendor';
          }
          if (id.includes('/src/area51/')) return 'area51-3d';
          if (id.includes('/src/data/')) return 'game-data';
          if (
            id.includes('/src/pit/') ||
            id.includes('/src/pitboss/pitBossHex.js') ||
            id.includes('/src/pitboss/pitBossFormations.js') ||
            id.includes('/src/pitboss/pitBossHexKeyUi.js')
          ) return 'pit-arena';
          if (id.includes('/src/pitboss/')) return 'pit-boss';
          if (id.includes('/src/vfx/')) return 'game-vfx';
          if (id.includes('/src/audio/')) return 'game-audio';
        }
      }
    }
  }
});
