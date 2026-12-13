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
    rolldownOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        arpg: resolve(process.cwd(), 'arpg.html'),
      },
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-three', test: /node_modules[\\/]three/, priority: 40 },
            { name: 'vendor-pixi', test: /node_modules[\\/](pixi\.js|@pixi)/, priority: 40 },
            { name: 'vendor', test: /node_modules/, priority: 30 },
            { name: 'area51-3d', test: /src[\\/]area51[\\/]/, priority: 20 },
            { name: 'game-data', test: /src[\\/]data[\\/]/, priority: 20 },
            {
              name: 'pit-arena',
              test: /src[\\/](pit[\\/]|pitboss[\\/](pitBossHex|pitBossFormations|pitBossHexKeyUi)\.js)/,
              priority: 25,
            },
            { name: 'pit-boss', test: /src[\\/]pitboss[\\/]/, priority: 20 },
            { name: 'game-vfx', test: /src[\\/]vfx[\\/]/, priority: 20 },
            { name: 'game-audio', test: /src[\\/]audio[\\/]/, priority: 20 },
          ],
        },
      },
    },
  }
});
