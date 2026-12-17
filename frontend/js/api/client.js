// Thin wrapper around fetch for the Django API (/api/...).
// In development Vite proxies /api to http://127.0.0.1:8000 (see vite.config.js),
// so requests are same-origin and the session cookie is sent automatically.

export class ApiError extends Error {
  constructor(status, detail, errors = {}) {
    super(detail || `Request failed (${status}).`);
    this.status = status;
    this.detail = this.message;
    this.errors = errors;
  }
}

let csrfReady = null;

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : '';
}

async function ensureCsrf() {
  if (readCookie('csrftoken')) return;
  csrfReady ??= fetch('/api/auth/csrf/', { credentials: 'same-origin' }).finally(() => { csrfReady = null; });
  await csrfReady;
}

export async function api(path, { method = 'GET', body, signal, keepalive, retried = false } = {}) {
  const options = { method, credentials: 'same-origin', headers: { Accept: 'application/json' }, signal, keepalive };
  if (method !== 'GET') {
    await ensureCsrf();
    options.headers['X-CSRFToken'] = readCookie('csrftoken');
  }
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    // File uploads: the browser sets the multipart Content-Type and boundary.
    options.body = body;
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new ApiError(0, 'Could not reach the Locked-In server. Check that the backend is running.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // A CSRF failure right after login/logout means the token rotated: retry once.
    if (response.status === 403 && /CSRF/i.test(data?.detail || '') && !retried) {
      document.cookie = 'csrftoken=; Max-Age=0; path=/';
      return api(path, { method, body, signal, keepalive, retried: true });
    }
    throw new ApiError(response.status, data?.detail, data?.errors || {});
  }
  return data;
}
