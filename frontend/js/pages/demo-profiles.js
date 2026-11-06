import { readSession } from '../api/sync.js';
// Public sample profiles matching the seeded test accounts; never include passwords.
// The signed-in user's real profile comes from the server session cache.
export const demoProfiles = [
  {
    id: 'alex',
    fullName: 'Alex Smith',
    email: 'alex@example.com',
    memberSince: 'October 2026',
    bio: 'Working on building a consistent training routine.',
    activityLevel: 'Moderately active',
  },
  {
    id: 'sara',
    fullName: 'Sara Ahmed',
    email: 'sara@example.com',
    memberSince: 'October 2026',
    bio: '',
    activityLevel: '',
  },
  {
    id: 'omar',
    fullName: 'Omar Hassan',
    email: 'omar@example.com',
    memberSince: 'October 2026',
    bio: 'Enjoying walking and trying new workouts.',
    activityLevel: 'Lightly active',
  },
  {
    id: 'admin',
    role: 'admin',
    fullName: 'Nina Rossi (Admin)',
    email: 'admin@lockedin.com',
    memberSince: 'October 2026',
    bio: 'Platform Administrator & Safety Officer at Locked-In.',
    activityLevel: 'Very active',
  },
  {
    id: 'professional',
    role: 'professional',
    professionalType: 'Dual Specialist',
    fullName: 'Marcus Reid (Professional)',
    email: 'pro@lockedin.com',
    memberSince: 'October 2026',
    bio: 'Fictional demo professional offering coaching and nutrition services.',
    activityLevel: 'Very active',
  },
];

export function getDemoProfile(id, storage) {
  const saved = readSession(storage ?? globalThis.sessionStorage);
  if (saved && id && saved.profile.id === id) return { ...saved.profile };
  return demoProfiles.find((profile) => profile.id === id) ?? null;
}
