/**
 * velocity-rush/vite.config.js
 * Vite configuration for a vanilla Three.js ES-module project.
 */

import { defineConfig } from 'vite';

export default defineConfig({
  // Vite default is already suitable for vanilla projects.
  // Keep configuration explicit for production-quality foundation.
  server: {
    port: 5173,
    strictPort: true
  },
  build: {
    sourcemap: true,
    target: 'esnext'
  }
});

