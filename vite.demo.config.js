import { defineConfig } from 'vite';

export default defineConfig({
  base: '/activity-heatmap/',
  root: 'demo',
  build: {
    outDir: '../dist-demo',
    emptyOutDir: true
  }
});
