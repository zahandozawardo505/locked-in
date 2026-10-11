import test from 'node:test';
import assert from 'node:assert/strict';
import { demoProfiles, getDemoProfile } from './demo-profiles.js';

test('finds each sample profile by its unique ID', () => {
  assert.equal(new Set(demoProfiles.map(({ id }) => id)).size, demoProfiles.length);
  for (const profile of demoProfiles) {
    assert.deepEqual(getDemoProfile(profile.id), profile);
  }
});

test('returns null for unknown profiles', () => {
  for (const id of ['unknown', '', undefined, null]) {
    assert.equal(getDemoProfile(id), null);
  }
});

test('sample profiles include public details only, never credentials', () => {
  for (const profile of demoProfiles) {
    assert.ok(profile.fullName);
    assert.match(profile.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    assert.equal('password' in profile, false);
  }
});

test('includes a profile with empty optional details for testing empty states', () => {
  const profile = getDemoProfile('sara');
  assert.equal(profile.bio, '');
  assert.equal(profile.activityLevel, '');
});
