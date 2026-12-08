import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createConnection } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function isPortListening(port = 8000, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port });
    const done = (listening) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(listening);
    };
    socket.setTimeout(400);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

function resolveBackendPython(backendDir) {
  const winVenv = join(backendDir, '.venv', 'Scripts', 'python.exe');
  if (existsSync(winVenv)) return { cmd: winVenv, prefixArgs: [] };
  const unixVenv = join(backendDir, '.venv', 'bin', 'python');
  if (existsSync(unixVenv)) return { cmd: unixVenv, prefixArgs: [] };
  return process.platform === 'win32'
    ? { cmd: 'py', prefixArgs: ['-3'] }
    : { cmd: 'python3', prefixArgs: [] };
}

// Automatically start the Django API server on 127.0.0.1:8000 during `npm run dev` / `npm run preview`
// whenever it is not already running in another terminal.
function djangoBackend() {
  let starting = null;

  const ensureBackend = async () => {
    if (await isPortListening(8000)) return;
    if (starting) return starting;

    starting = (async () => {
      const backendDir = fileURLToPath(new URL('../backend/', import.meta.url));
      const managePy = join(backendDir, 'manage.py');
      if (!existsSync(managePy)) return;

      const { cmd, prefixArgs } = resolveBackendPython(backendDir);
      const child = spawn(
        cmd,
        [...prefixArgs, '-u', 'manage.py', 'runserver', '127.0.0.1:8000', '--noreload'],
        { cwd: backendDir, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }
      );

      globalThis.__lockedInDjangoChild = child;
      child.stderr?.on('data', (chunk) => {
        const text = String(chunk);
        if (/Error|Exception|Traceback/i.test(text)) process.stderr.write(`[django] ${text}`);
      });

      const stopChild = () => {
        if (globalThis.__lockedInDjangoChild && !globalThis.__lockedInDjangoChild.killed) {
          try { globalThis.__lockedInDjangoChild.kill(); } catch { /* ignore */ }
        }
      };
      if (!globalThis.__lockedInDjangoExitHooked) {
        globalThis.__lockedInDjangoExitHooked = true;
        process.on('exit', stopChild);
        process.on('SIGINT', () => { stopChild(); process.exit(0); });
        process.on('SIGTERM', () => { stopChild(); process.exit(0); });
      }

      const deadline = Date.now() + 6000;
      while (Date.now() < deadline) {
        if (child.exitCode !== null) break;
        if (await isPortListening(8000)) {
          console.log('  ➜  Backend: http://127.0.0.1:8000/ (Django API ready)');
          break;
        }
        await new Promise((r) => setTimeout(r, 150));
      }
    })().finally(() => { starting = null; });

    return starting;
  };

  return {
    name: 'locked-in-django-backend',
    async configureServer() {
      await ensureBackend();
    },
    async configurePreviewServer() {
      await ensureBackend();
    },
  };
}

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
  plugins: [react(), staticImages(), djangoBackend()],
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
