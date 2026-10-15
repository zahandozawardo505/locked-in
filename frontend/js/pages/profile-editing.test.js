import test from 'node:test';
import assert from 'node:assert/strict';
import { getDemoProfile } from './demo-profiles.js';
import { loadDemoProfile, saveDemoProfile, validateProfile } from './profile-editing.js';

function memoryStorage() {
  const entries = new Map();
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
}

test('accepts valid details and empty optional fields', () => {
  assert.deepEqual(validateProfile(getDemoProfile('alex')), {});
  assert.deepEqual(validateProfile(getDemoProfile('sara')), {});
});

test('validates required details and length boundaries', () => {
  const profile = getDemoProfile('alex');
  for (const fullName of ['', ' ', 'A', 'A'.repeat(101)]) {
    assert.ok(validateProfile({ ...profile, fullName }).fullName);
  }
  for (const email of ['', 'alex', 'a b@example.com', 'a@@example.com', `${'a'.repeat(250)}@example.com`]) {
    assert.ok(validateProfile({ ...profile, email }).email);
  }
  assert.deepEqual(validateProfile({ ...profile, fullName: ' أحمد محمد ', bio: 'x'.repeat(500) }), {});
  assert.ok(validateProfile({ ...profile, bio: 'x'.repeat(501) }).bio);
  assert.ok(validateProfile({ ...profile, activityLevel: 'invalid' }).activityLevel);
});

test('saves normalized editable details and keeps sample identity unchanged', () => {
  const storage = memoryStorage();
  const values = { ...getDemoProfile('alex'), fullName: ' New Name ', email: ' new@example.com ', bio: ' New bio ', id: 'omar', memberSince: 'fake', password: 'not-saved' };
  assert.equal(saveDemoProfile('alex', values, storage), true);
  const loaded = loadDemoProfile('alex', storage);
  assert.equal(loaded.fullName, 'New Name');
  assert.equal(loaded.email, 'new@example.com');
  assert.equal(loaded.bio, 'New bio');
  assert.equal(loaded.id, 'alex');
  assert.equal(loaded.memberSince, getDemoProfile('alex').memberSince);
  assert.equal('password' in loaded, false);
  assert.equal(storage.getItem('locked-in:demo-profile:alex').includes('not-saved'), false);
  assert.equal(values.fullName, ' New Name ');
});

test('edits are isolated per profile and do not mutate original data', () => {
  const storage = memoryStorage();
  saveDemoProfile('alex', { ...getDemoProfile('alex'), fullName: 'Changed Name' }, storage);
  assert.deepEqual(loadDemoProfile('sara', storage), getDemoProfile('sara'));
  assert.equal(getDemoProfile('alex').fullName, 'Alex Smith');
});

test('rejects unknown IDs and invalid edits without overwriting saved data', () => {
  const storage = memoryStorage();
  const profile = getDemoProfile('alex');
  assert.equal(loadDemoProfile('unknown', storage), null);
  assert.equal(saveDemoProfile('unknown', profile, storage), false);
  saveDemoProfile('alex', profile, storage);
  assert.equal(saveDemoProfile('alex', { ...profile, email: 'bad' }, storage), false);
  assert.deepEqual(loadDemoProfile('alex', storage), profile);
});

test('falls back safely when storage is malformed or contains invalid fields', () => {
  const storage = memoryStorage();
  for (const value of ['not-json', 'null', '{}', JSON.stringify({ ...getDemoProfile('alex'), fullName: '' }), JSON.stringify({ ...getDemoProfile('alex'), bio: 123 })]) {
    storage.setItem('locked-in:demo-profile:alex', value);
    assert.deepEqual(loadDemoProfile('alex', storage), getDemoProfile('alex'));
  }
});

test('handles blocked storage without claiming a successful save', () => {
  const storage = {
    getItem() { throw new Error('Blocked'); },
    setItem() { throw new Error('Blocked'); },
  };
  assert.deepEqual(loadDemoProfile('alex', storage), getDemoProfile('alex'));
  assert.equal(saveDemoProfile('alex', getDemoProfile('alex'), storage), false);
});
