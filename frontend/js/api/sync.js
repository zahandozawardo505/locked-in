// Keeps the browser cache and the Django database in step.
//
// The page controllers in js/pages/ were written to read and write browser
// storage synchronously. Instead of rewriting all of them, the backend is the
// source of truth and browser storage is a cache:
//   • after login, and on every page load, `bootSession()` fetches
//     /api/auth/bootstrap/ and writes the user's data into the cache keys
//     the controllers already read;
//   • when a controller saves, it calls `push(kind, data)`, which sends the
//     new document to the API in the background.
// A failed save fires `locked-in:sync-error`, shown by <SyncStatus />.

import { api } from './client.js';

export const SESSION_KEY = 'locked-in:session';
export const sessionEvent = 'locked-in:session-changed';
export const syncErrorEvent = 'locked-in:sync-error';
export const dataRefreshedEvent = 'locked-in:data-refreshed';
export const WORKOUT_KEYS = { history: 'lockedin.workouts.history', active: 'lockedin.workouts.active' };
export const ADMIN_STORE_KEY = 'lockedin_admin_store_v1';
export const ADMIN_USERS_KEY = 'lockedin_admin_users_v1';
export const SITE_SETTINGS_KEY = 'lockedin_site_settings_v1';

export const cacheKeys = {
  fitness: (id) => `locked-in:fitness:${id}`,
  nutrition: (id) => `locked-in:nutrition:${id}`,
  portal: (id) => `locked-in:pro-portal:${id}`,
};

const inBrowser = () => typeof window !== 'undefined' && typeof fetch === 'function';
const emit = (name, detail) => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(name, { detail })); };

function safe(action) {
  try { return action(); } catch { return undefined; }
}

// ── Session cache ────────────────────────────────────────────────────────

export function readSession(storage = globalThis.sessionStorage) {
  return safe(() => {
    const saved = JSON.parse(storage.getItem(SESSION_KEY) || 'null');
    return saved && typeof saved.profile?.id === 'string' ? saved : null;
  }) ?? null;
}

function writeJson(storage, key, value) {
  if (value === null || value === undefined) storage.removeItem(key);
  else storage.setItem(key, JSON.stringify(value));
}

export function hydrate(bootstrap) {
  const { user } = bootstrap;
  const session = globalThis.sessionStorage;
  const local = globalThis.localStorage;
  const previous = readSession();
  if (previous && previous.profile.id !== user.id) clearCache();
  writeJson(session, SESSION_KEY, {
    profile: user,
    assistant: bootstrap.assistant ?? null,
    impersonator: bootstrap.impersonator ?? null,
  });
  writeJson(session, cacheKeys.fitness(user.id), bootstrap.fitness);
  writeJson(session, cacheKeys.nutrition(user.id), bootstrap.nutrition);
  if ('portal' in bootstrap) writeJson(session, cacheKeys.portal(user.id), bootstrap.portal);
  if (bootstrap.workouts) {
    writeJson(local, WORKOUT_KEYS.history, bootstrap.workouts.history);
    writeJson(local, WORKOUT_KEYS.active, bootstrap.workouts.active);
  }
  if ('adminStore' in bootstrap) writeJson(local, ADMIN_STORE_KEY, bootstrap.adminStore);
  if ('adminUsers' in bootstrap) writeJson(session, ADMIN_USERS_KEY, bootstrap.adminUsers);
  if ('siteSettings' in bootstrap) writeJson(session, SITE_SETTINGS_KEY, bootstrap.siteSettings);
  emit(sessionEvent);
  emit(dataRefreshedEvent);
}

export function updateCachedProfile(profile) {
  const saved = readSession();
  if (!saved) return;
  writeJson(globalThis.sessionStorage, SESSION_KEY, { ...saved, profile });
  emit(sessionEvent);
}

export function updateCachedAssistant(assistant) {
  const saved = readSession();
  if (saved) writeJson(globalThis.sessionStorage, SESSION_KEY, { ...saved, assistant });
}

function clearCache() {
  const saved = readSession();
  safe(() => {
    if (saved) Object.values(cacheKeys).forEach((key) => globalThis.sessionStorage.removeItem(key(saved.profile.id)));
    globalThis.sessionStorage.removeItem(SESSION_KEY);
    globalThis.sessionStorage.removeItem('locked-in:assistant-chat');
    globalThis.sessionStorage.removeItem(ADMIN_USERS_KEY);
    globalThis.sessionStorage.removeItem(SITE_SETTINGS_KEY);
    Object.values(WORKOUT_KEYS).forEach((key) => globalThis.localStorage.removeItem(key));
    globalThis.localStorage.removeItem(ADMIN_STORE_KEY);
  });
}

export function clearLocalSession() {
  const hadSession = Boolean(readSession());
  if (hadSession) clearCache();
  emit(sessionEvent);
  return hadSession;
}

// Called once in main.jsx before the first render.
export async function bootSession() {
  if (!inBrowser()) return 'offline';
  try {
    const data = await api('/auth/bootstrap/');
    if (!data?.user) {
      clearLocalSession();
      return 'signed-out';
    }
    hydrate(data);
    return 'signed-in';
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      clearLocalSession();
      return 'signed-out';
    }
    return 'offline';
  }
}

export async function refreshFromServer() {
  const data = await api('/auth/bootstrap/');
  if (data?.user) hydrate(data);
  else clearLocalSession();
}

// ── Background saves ─────────────────────────────────────────────────────

const routes = {
  fitness: () => ['PUT', '/progress/'],
  nutrition: () => ['PUT', '/nutrition/'],
  workoutHistory: () => ['PUT', '/workouts/history/'],
  workoutActive: (data) => (data === null ? ['DELETE', '/workouts/active/'] : ['PUT', '/workouts/active/']),
  portal: () => ['PUT', '/professionals/portal/'],
  adminStore: () => ['PUT', '/site/admin-store/'],
};

const pending = new Map();
const timers = new Map();
const chains = new Map();
const KEEPALIVE_LIMIT = 60000;

export function push(kind, data, delay = 300) {
  const session = inBrowser() ? readSession() : null;
  if (!session || !routes[kind]) return;
  if (kind === 'adminStore' && session.profile.role !== 'admin') return;
  if (kind === 'portal' && session.profile.role !== 'professional') return;
  pending.set(kind, data);
  clearTimeout(timers.get(kind));
  timers.set(kind, setTimeout(() => flush(kind), delay));
}

function flush(kind) {
  if (!pending.has(kind)) return;
  const data = pending.get(kind);
  pending.delete(kind);
  clearTimeout(timers.get(kind));
  const [method, path] = routes[kind](data);
  const body = method === 'DELETE' ? undefined : data;
  const keepalive = body === undefined || JSON.stringify(body).length < KEEPALIVE_LIMIT;
  const next = (chains.get(kind) || Promise.resolve())
    .then(() => api(path, { method, body, keepalive }))
    .catch((error) => {
      if (error.status === 401 || (error.status === 403 && /credentials|authenticat/i.test(error.detail))) clearLocalSession();
      emit(syncErrorEvent, { kind, message: error.detail || 'Could not save your changes to the server.' });
    });
  chains.set(kind, next);
}

// Pages navigate with full page loads, so send anything still waiting.
export async function flushPendingSaves() {
  [...pending.keys()].forEach(flush);
  await Promise.allSettled([...chains.values()]);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => [...pending.keys()].forEach(flush));
}
