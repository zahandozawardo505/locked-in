import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeServerUsersIntoStore } from './admin-users-sync.js';

// UT-35 -> LI-SR-7.1, LI-SR-7.2
test('UT-35 newly registered member and professional accounts appear in admin users and applications', () => {
  const initialStore = {
    settings: {
      announcement: { enabled: true, text: 'Old text', type: 'primary' },
      allowRegistration: true,
    },
    users: [
      { id: 999, name: 'Fake Mock User', email: 'fake@example.com', role: 'Member', validity: 'Verified & Valid' },
      {
        id: 2,
        isRealAccount: true,
        name: 'Sara Ahmed',
        email: 'sara@example.com',
        role: 'Member',
        validity: 'Verified & Valid',
        trustScore: 93,
        warnings: [{ id: 1, date: '2026-12-01', note: 'Test note' }],
      },
    ],
    applications: [],
  };

  const serverUsers = [
    {
      id: '12',
      fullName: 'Elena Rostova',
      email: 'elena@example.com',
      role: 'professional',
      professionalType: 'Sports Nutritionist',
      isActive: true,
      verified: false,
      dateJoined: '2026-12-08T18:10:00Z',
      bio: 'Sports dietitian',
      application: { certifications: 'RD, CISSN', experience: '6-10 years', specialties: ['Sports nutrition'] },
    },
    {
      id: '11',
      fullName: 'Tariq Mansour',
      email: 'tariq@example.com',
      role: 'member',
      isActive: true,
      verified: false,
      dateJoined: '2026-12-08T18:05:00Z',
      bio: '',
      application: null,
    },
    {
      id: '2',
      fullName: 'Sara Ahmed',
      email: 'sara@example.com',
      role: 'member',
      isActive: true,
      verified: false,
      dateJoined: '2026-11-01T10:00:00Z',
      bio: '',
      application: null,
    },
  ];

  const merged = mergeServerUsersIntoStore(initialStore, serverUsers, {
    announcement: { enabled: true, text: 'Live challenge!', type: 'warning' },
    allowRegistration: false,
  });

  assert.deepEqual(
    merged.users.map((u) => ({ id: u.id, email: u.email, role: u.role, validity: u.validity })),
    [
      { id: 12, email: 'elena@example.com', role: 'Nutritionist', validity: 'Pending Verification' },
      { id: 11, email: 'tariq@example.com', role: 'Member', validity: 'Unverified' },
      { id: 2, email: 'sara@example.com', role: 'Member', validity: 'Verified & Valid' },
    ]
  );
  assert.equal(merged.users[2].trustScore, 93);
  assert.equal(merged.users[2].warnings.length, 1);

  assert.equal(merged.applications.length, 1);
  assert.equal(merged.applications[0].email, 'elena@example.com');
  assert.equal(merged.applications[0].status, 'pending');

  assert.deepEqual(merged.settings.announcement, { enabled: true, text: 'Live challenge!', type: 'warning' });
  assert.equal(merged.settings.allowRegistration, false);
});
