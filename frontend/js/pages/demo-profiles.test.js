import test from 'node:test';
import assert from 'node:assert/strict';
import { demoProfiles, getDemoProfile } from './demo-profiles.js';

// UT-43 -> LI-SR-1.5
test('UT-43 finds each sample profile by its unique ID', () => {
  assert.equal(new Set(demoProfiles.map(({ id }) => id)).size, demoProfiles.length);
  for (const profile of demoProfiles) {
    assert.deepEqual(getDemoProfile(profile.id), profile);
  }
});

// UT-44 -> LI-SR-1.5
test('UT-44 returns null for unknown profiles', () => {
  for (const id of ['unknown', '', undefined, null]) {
    assert.equal(getDemoProfile(id), null);
  }
});

// UT-45 -> LI-SR-1.3
test('UT-45 sample profiles include public details only, never credentials', () => {
  for (const profile of demoProfiles) {
    assert.ok(profile.fullName);
    assert.match(profile.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    assert.equal('password' in profile, false);
  }
});

// UT-46 -> LI-SR-1.5
test('UT-46 includes a profile with empty optional details for testing empty states', () => {
  const profile = getDemoProfile('sara');
  assert.equal(profile.bio, '');
  assert.equal(profile.activityLevel, '');
});
