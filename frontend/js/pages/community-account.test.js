import test from 'node:test';
import assert from 'node:assert/strict';
import { commentAuthor } from './community-account.js';
import { startDemoSession } from './demo-session.js';
import { saveDemoProfile } from './profile-editing.js';
import { getDemoProfile } from './demo-profiles.js';

test('guests have no comment identity', () => {
  assert.equal(commentAuthor({ getItem: () => null }), null);
});
test('comments use the actual account and reflect edited names without fake verification', () => {
  const entries = new Map();
  const storage = { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
  startDemoSession({ email: 'sara@example.com' }, storage);
  assert.equal(commentAuthor(storage).name, 'Sara Ahmed');
  saveDemoProfile('sara', { ...getDemoProfile('sara'), fullName: 'Sara Updated' }, storage);
  assert.equal(commentAuthor(storage).name, 'Sara Updated');
  assert.equal(commentAuthor(storage).initials, 'SU');
  assert.equal(commentAuthor(storage).verified, false);
});
