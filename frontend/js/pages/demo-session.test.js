import test from 'node:test';
import assert from 'node:assert/strict';
import { getDemoSession, getImpersonator, isDemoAdmin, isDemoProfessional } from './demo-session.js';
import { getDemoProfile } from './demo-profiles.js';
import { SESSION_KEY } from '../api/sync.js';

function storage(session) {
  const entries = new Map(session ? [[SESSION_KEY, JSON.stringify(session)]] : []);
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value), removeItem: (key) => entries.delete(key) };
}

const serverProfile = { id: '7', fullName: 'Lina Park', email: 'lina@example.com', role: 'member', memberSince: 'November 2026', bio: '', activityLevel: '' };

test('the session comes from the cached server profile', () => {
  const store = storage({ profile: serverProfile, assistant: null });
  assert.deepEqual(getDemoSession(store), { profileId: '7', fullName: 'Lina Park', email: 'lina@example.com', role: 'member', professionalType: undefined });
  assert.deepEqual(getDemoProfile('7', store), serverProfile);
});

test('missing, corrupted or incomplete cache entries mean signed out', () => {
  assert.equal(getDemoSession(storage()), null);
  for (const value of ['not JSON', 'null', '{}', '{"profile":{}}', '{"profile":{"id":7}}']) {
    const store = storage();
    store.setItem(SESSION_KEY, value);
    assert.equal(getDemoSession(store), null, value);
  }
  const blocked = { getItem() { throw new Error('Blocked'); } };
  assert.equal(getDemoSession(blocked), null);
});

test('UI permissions follow the role the server returned', () => {
  assert.equal(isDemoAdmin({ role: 'admin' }), true);
  assert.equal(isDemoProfessional({ role: 'professional' }), true);
  for (const role of ['member', 'professional', undefined]) assert.equal(isDemoAdmin({ role }), false);
  for (const role of ['member', 'admin', undefined]) assert.equal(isDemoProfessional({ role }), false);
  assert.equal(isDemoAdmin(null), false);
  assert.equal(isDemoProfessional(undefined), false);
});

test('impersonator metadata is exposed only during an active admin impersonation session', () => {
  assert.equal(getImpersonator(storage({ profile: serverProfile, assistant: null })), null);
  const impersonated = storage({
    profile: serverProfile,
    assistant: null,
    impersonator: { id: '4', fullName: 'Nina Rossi (Admin)' },
  });
  assert.deepEqual(getImpersonator(impersonated), { id: '4', fullName: 'Nina Rossi (Admin)' });
});
