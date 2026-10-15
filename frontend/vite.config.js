import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        register: fileURLToPath(new URL('./pages/auth/register.html', import.meta.url)),
        login: fileURLToPath(new URL('./pages/auth/login.html', import.meta.url)),
      },
    },
  },
  server: {
    port: 3000,
  },
});
