// frontend/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
// import svgr from 'vite-plugin-svgr'; // MANTENLO COMENTADO POR AHORA

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5174,
    strictPort: false,
    https: false,
    allowedHosts: ['.ngrok-free.app'],
    proxy: { // Asegúrate que esto es lo que necesitas, o quítalo si no
      '/api': {
        target: 'https://api.senti.lat',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  plugins: [
    react() // Solo react() por ahora
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json'],
  }
});