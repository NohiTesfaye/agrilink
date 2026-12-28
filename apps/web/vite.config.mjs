import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: { include: ['@agrilink/shared'] },
  build: {
    commonjsOptions: { include: [/packages[\\/]shared/, /node_modules/] },
  },
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
