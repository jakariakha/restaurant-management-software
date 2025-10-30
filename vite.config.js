import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    server: {
    host: '192.168.1.4',
    port: 5173,
    cors: true, // ✅ allow CORS for all origins
    hmr: {
      host: '192.168.1.4',
    },
  },
});
