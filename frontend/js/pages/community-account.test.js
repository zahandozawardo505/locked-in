import test from 'node:test';
import assert from 'node:assert/strict';
import { commentAuthor } from './community-account.js';
import { SESSION_KEY } from '../api/sync.js';

// UT-36 -> LI-SR-6.2
test('UT-36 guests have no comment identity', () => {
  assert.equal(commentAuthor({ getItem: () => null }), null);
});

// UT-37 -> LI-SR-6.2
test('UT-37 comments use the signed-in account without fake verification', () => {
  const profile = { id: '3', fullName: 'Sara Updated', email: 'sara@example.com', role: 'member' };
  const storage = { getItem: (key) => (key === SESSION_KEY ? JSON.stringify({ profile }) : null) };
  assert.equal(commentAuthor(storage).name, 'Sara Updated');
  assert.equal(commentAuthor(storage).initials, 'SU');
  assert.equal(commentAuthor(storage).verified, false);
  assert.equal(commentAuthor(storage).id, '3');
});
