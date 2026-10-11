import test from 'node:test';
import assert from 'node:assert/strict';
import { endDemoSession, getDemoSession, startDemoSession } from './demo-session.js';
import { saveDemoProfile } from './profile-editing.js';
import { getDemoProfile } from './demo-profiles.js';

function storage() {
  const entries = new Map();
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value), removeItem: (key) => entries.delete(key) };
}

test('login session maps each demo email to the correct profile', () => {
  for (const id of ['alex', 'sara', 'omar']) {
    const store = storage();
    const profile = getDemoProfile(id);
    assert.equal(startDemoSession({ email: profile.email }, store), true);
    assert.deepEqual(getDemoSession(store), { profileId: id, fullName: profile.fullName, email: profile.email });
    assert.deepEqual(JSON.parse(store.getItem('locked-in:demo-session')), { profileId: id });
  }
});

test('rejects unknown accounts and invalid or corrupted stored sessions', () => {
  const store = storage();
  assert.equal(startDemoSession({ email: 'unknown@example.com' }, store), false);
  for (const value of ['not JSON', 'null', '{}', '{"profileId":"unknown"}']) {
    store.setItem('locked-in:demo-session', value);
    assert.equal(getDemoSession(store), null);
  }
});

test('profile edits update the displayed account name without changing login identity', () => {
  const store = storage();
  startDemoSession({ email: 'alex@example.com' }, store);
  saveDemoProfile('alex', { ...getDemoProfile('alex'), fullName: 'Updated Name', email: 'edited@example.com' }, store);
  assert.deepEqual(getDemoSession(store), { profileId: 'alex', fullName: 'Updated Name', email: 'edited@example.com' });
});

test('logout clears only the identity and preserves profile and fitness records', () => {
  const store = storage();
  startDemoSession({ email: 'alex@example.com', password: 'not-stored' }, store);
  store.setItem('locked-in:fitness:alex', 'sample fitness records');
  saveDemoProfile('alex', getDemoProfile('alex'), store);
  assert.equal(endDemoSession(store), true);
  assert.equal(getDemoSession(store), null);
  assert.equal(store.getItem('locked-in:fitness:alex'), 'sample fitness records');
  assert.ok(store.getItem('locked-in:demo-profile:alex'));
  assert.equal(startDemoSession({ email: 'sara@example.com' }, store), true);
  assert.equal(getDemoSession(store).profileId, 'sara');
});

test('blocked session storage cannot report successful login or logout', () => {
  const blocked = {
    getItem() { throw new Error('Blocked'); },
    setItem() { throw new Error('Blocked'); },
    removeItem() { throw new Error('Blocked'); },
  };
  assert.equal(startDemoSession({ email: 'alex@example.com' }, blocked), false);
  assert.equal(endDemoSession(blocked), false);
  assert.equal(getDemoSession(blocked), null);
});
