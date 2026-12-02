import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'local-example-fonts',
    enforce: 'pre',
    transform(css, id) {
      // BeeQ ships font faces with remote URLs. These examples use system fonts.
      if (id.includes('/@beeq/core/dist/beeq/beeq.css')) return css.replace(/@font-face\s*\{[^}]*\}/g, '');
    },
  }],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@beeq/')) return 'beeq';
          if (id.includes('/node_modules/') && id.includes('/@radix-ui/')) return 'radix';
        },
      },
    },
  },
});
