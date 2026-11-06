import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Preserve existing local image URLs in production without duplicating assets.
function staticImages() {
  return {
    name: 'locked-in-static-images',
    generateBundle() {
      const root = fileURLToPath(new URL('./assets/', import.meta.url));
      const walk = (directory, prefix = '') => {
        for (const entry of readdirSync(directory, { withFileTypes: true })) {
          const path = join(directory, entry.name);
          const name = prefix + entry.name;
          if (entry.isDirectory()) walk(path, name + '/');
          else this.emitFile({ type: 'asset', fileName: 'assets/' + name, source: readFileSync(path) });
        }
      };
      walk(root);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), staticImages()],
  server: {
    port: 3000,
    // The Django backend (python manage.py runserver) answers /api and its admin site.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/django-admin': 'http://127.0.0.1:8000',
      '/static/admin': 'http://127.0.0.1:8000',
    },
  },
  preview: {
    port: 3000,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/django-admin': 'http://127.0.0.1:8000',
      '/static/admin': 'http://127.0.0.1:8000',
    },
  },
});
