import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/three/')) return 'three';
          if (id.includes('/gsap/')) return 'motion';
          if (id.includes('/@theatre/') || id.includes('/immutable/'))
            return 'timeline';
          if (/\/(react|react-dom|scheduler)\//.test(id)) return 'react';
        },
      },
    },
  },
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
});
