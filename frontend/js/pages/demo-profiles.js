// Public sample profiles only; independent of login and never include passwords.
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
];

export function getDemoProfile(id) {
  return demoProfiles.find((profile) => profile.id === id) ?? null;
}
