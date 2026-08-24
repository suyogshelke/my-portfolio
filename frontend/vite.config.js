import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // API calls hit /api/* and get proxied to Express, so the frontend
    // code never hard-codes localhost:5000.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
