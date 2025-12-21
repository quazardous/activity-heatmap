import { defineConfig } from 'vite';
import { resolve } from 'path';

// Standalone build: bundles d3 and dayjs for CDN usage
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/activity-heatmap.js'),
      name: 'ActivityHeatmap',
      fileName: 'activity-heatmap.standalone',
      formats: ['iife']
    },
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      output: {
        // All dependencies are bundled
        inlineDynamicImports: true
      }
    }
  }
});
