import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // In development the PHP API runs separately; API_TARGET points at it.
    proxy: { '/api': process.env.API_TARGET ?? 'http://localhost:8000' },
  },
});
