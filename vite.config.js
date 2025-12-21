import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/activity-heatmap.js'),
      name: 'ActivityHeatmap',
      fileName: 'activity-heatmap',
      formats: ['es', 'umd']
    },
    rollupOptions: {
      external: ['d3', 'dayjs', 'dayjs/plugin/isoWeek', 'dayjs/plugin/weekOfYear', 'dayjs/plugin/advancedFormat'],
      output: {
        globals: {
          d3: 'd3',
          dayjs: 'dayjs',
          'dayjs/plugin/isoWeek': 'dayjs_plugin_isoWeek',
          'dayjs/plugin/weekOfYear': 'dayjs_plugin_weekOfYear',
          'dayjs/plugin/advancedFormat': 'dayjs_plugin_advancedFormat'
        }
      }
    }
  }
});
