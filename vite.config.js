import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: process.env.PROFILE ? { 'react-dom/client': 'react-dom/profiling' } : {} },
  build: { minify: process.env.PROFILE ? false : 'oxc' },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
});
