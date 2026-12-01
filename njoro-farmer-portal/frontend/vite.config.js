import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Optional: proxy so you can leave VITE_API_URL unset in dev
    proxy: { '/api': 'http://localhost:5000' },
  },
});
