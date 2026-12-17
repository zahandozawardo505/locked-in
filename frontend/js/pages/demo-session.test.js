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

// UT-47 -> LI-SR-1.3
test('UT-47 the session comes from the cached server profile', () => {
  const store = storage({ profile: serverProfile });
  assert.deepEqual(getDemoSession(store), { profileId: '7', fullName: 'Lina Park', email: 'lina@example.com', role: 'member', professionalType: undefined });
  assert.deepEqual(getDemoProfile('7', store), serverProfile);
});

// UT-48 -> LI-SR-1.3
test('UT-48 missing, corrupted or incomplete cache entries mean signed out', () => {
  assert.equal(getDemoSession(storage()), null);
  for (const value of ['not JSON', 'null', '{}', '{"profile":{}}', '{"profile":{"id":7}}']) {
    const store = storage();
    store.setItem(SESSION_KEY, value);
    assert.equal(getDemoSession(store), null, value);
  }
  const blocked = { getItem() { throw new Error('Blocked'); } };
  assert.equal(getDemoSession(blocked), null);
});

// UT-49 -> LI-SR-1.4
test('UT-49 UI permissions follow the role the server returned', () => {
  assert.equal(isDemoAdmin({ role: 'admin' }), true);
  assert.equal(isDemoProfessional({ role: 'professional' }), true);
  for (const role of ['member', 'professional', undefined]) assert.equal(isDemoAdmin({ role }), false);
  for (const role of ['member', 'admin', undefined]) assert.equal(isDemoProfessional({ role }), false);
  assert.equal(isDemoAdmin(null), false);
  assert.equal(isDemoProfessional(undefined), false);
});

// UT-50 -> LI-SR-7.1
test('UT-50 impersonator metadata is exposed only during an active admin impersonation session', () => {
  assert.equal(getImpersonator(storage({ profile: serverProfile })), null);
  const impersonated = storage({
    profile: serverProfile,
    impersonator: { id: '4', fullName: 'Nina Rossi (Admin)' },
  });
  assert.deepEqual(getImpersonator(impersonated), { id: '4', fullName: 'Nina Rossi (Admin)' });
});
