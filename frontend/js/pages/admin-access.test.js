import test from 'node:test';
import assert from 'node:assert/strict';
import { isDemoAdmin } from './demo-session.js';
import { isAdminRoute } from '../routes.js';

test('only the configured demo administrator has admin UI permissions', () => {
  assert.equal(isDemoAdmin({ profileId: 'admin' }), true);
  for (const profileId of ['alex', 'sara', 'omar', 'unknown', '']) {
    assert.equal(isDemoAdmin({ profileId }), false);
  }
  assert.equal(isDemoAdmin(null), false);
  assert.equal(isDemoAdmin(undefined), false);
});

test('editable email/name or a caller-supplied role cannot promote regular users', () => {
  assert.equal(isDemoAdmin({ profileId: 'sara', email: 'admin@lockedin.com', fullName: 'Admin', role: 'admin' }), false);
  assert.equal(isDemoAdmin({ profileId: 'admin', email: 'edited@example.com', fullName: 'Updated name' }), true);
});

test('all admin paths and their legacy aliases require the admin gate', () => {
  for (const path of ['/admin', '/admin/', '/admin/users', '/admin/applications', '/admin/reports', '/pages/admin/dashboard.html', '/pages/admin/users.html', '/pages/admin/applications.html', '/pages/admin/reports.html']) {
    assert.equal(isAdminRoute(path), true, path);
  }
  for (const path of ['/', '/login', '/profile', '/community', '/administrator']) {
    assert.equal(isAdminRoute(path), false, path);
  }
});
