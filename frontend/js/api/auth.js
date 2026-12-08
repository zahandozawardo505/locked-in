// Account requests. Each successful sign-in fills the browser cache via hydrate().
import { api } from './client.js';
import { clearLocalSession, flushPendingSaves, hydrate, updateCachedProfile } from './sync.js';

export async function login({ email, password }) {
  const data = await api('/auth/login/', { method: 'POST', body: { email: email.trim(), password } });
  hydrate(data);
  return data.user;
}

export async function register(values) {
  const data = await api('/auth/register/', { method: 'POST', body: values });
  hydrate(data);
  return data.user;
}

export async function registerProfessional(values) {
  const data = await api('/professionals/register/', { method: 'POST', body: values });
  hydrate(data);
  return data.user;
}

export async function logout() {
  try {
    await api('/auth/logout/', { method: 'POST' });
  } finally {
    clearLocalSession();
  }
}

export async function updateProfile(values) {
  const profile = await api('/auth/me/', { method: 'PATCH', body: values });
  updateCachedProfile(profile);
  return profile;
}

export function changePassword(values) {
  return api('/auth/password/', { method: 'POST', body: values });
}

export async function impersonateUser(userId) {
  await flushPendingSaves();
  const data = await api(`/site/users/${encodeURIComponent(userId)}/impersonate/`, { method: 'POST' });
  hydrate(data);
  return data.user;
}

export async function stopImpersonating() {
  await flushPendingSaves();
  const data = await api('/auth/stop-impersonating/', { method: 'POST' });
  hydrate(data);
  return data.user;
}
