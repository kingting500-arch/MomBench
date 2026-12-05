import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = process.env.MOMBENCH_API ?? 'http://127.0.0.1:8085';

/** Emits /asset-manifest.json so the service worker can precache every hashed chunk for full offline launch. */
function assetManifest(): Plugin {
  return {
    name: 'mombench-asset-manifest',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle)
        .filter((f) => !f.endsWith('.map') && f !== 'index.html')
        .map((f) => '/' + f);
      this.emitFile({
        type: 'asset',
        fileName: 'asset-manifest.json',
        source: JSON.stringify({ builtAt: new Date().toISOString(), files }, null, 0),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), assetManifest()],
  base: '/',
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
      '/audio': { target: API_TARGET, changeOrigin: true },
      '/caldav': { target: API_TARGET, changeOrigin: true },
      '/ws': { target: API_TARGET.replace(/^http/, 'ws'), ws: true, changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: ['es2020', 'safari15'],
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
  },
});
