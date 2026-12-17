import test from 'node:test';
import assert from 'node:assert/strict';
import { isDemoAdmin } from './demo-session.js';
import { isAdminRoute } from '../routes.js';

// UT-33 -> LI-SR-1.4
test('UT-33 admin UI permissions come only from the server role', () => {
  assert.equal(isDemoAdmin({ profileId: '1', role: 'admin' }), true);
  for (const role of ['member', 'professional', '', undefined]) {
    assert.equal(isDemoAdmin({ profileId: '1', role }), false);
  }
  assert.equal(isDemoAdmin({ profileId: 'admin', email: 'admin@lockedin.com' }), false);
  assert.equal(isDemoAdmin(null), false);
  assert.equal(isDemoAdmin(undefined), false);
});

// UT-34 -> LI-SR-1.4
test('UT-34 all admin paths and their legacy aliases require the admin gate', () => {
  for (const path of ['/admin', '/admin/', '/admin/users', '/admin/applications', '/admin/reports', '/pages/admin/dashboard.html', '/pages/admin/users.html', '/pages/admin/applications.html', '/pages/admin/reports.html']) {
    assert.equal(isAdminRoute(path), true, path);
  }
  for (const path of ['/', '/login', '/profile', '/community', '/administrator']) {
    assert.equal(isAdminRoute(path), false, path);
  }
});
