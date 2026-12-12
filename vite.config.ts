import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { analyzerPlugin } from './vite-plugin-analyzer';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), analyzerPlugin()],
  server: {
    port: 5173,
    host: true
  }
});
