// Pure helpers to merge real Django User accounts (from /api/site/users/ or bootstrap)
// with the Admin dashboard's local dossier metadata (trust score, notes, warnings, reviews).

const AVATAR_THEMES = [
  { avatarColor: 'rgba(200, 240, 74, 0.2)', textColor: '#C8F04A' },
  { avatarColor: 'rgba(64, 196, 255, 0.2)', textColor: '#40c4ff' },
  { avatarColor: 'rgba(192, 132, 252, 0.2)', textColor: '#c084fc' },
  { avatarColor: 'rgba(255, 145, 0, 0.2)', textColor: '#ff9100' },
  { avatarColor: 'rgba(79, 216, 160, 0.2)', textColor: '#4FD8A0' },
  { avatarColor: 'rgba(255, 215, 64, 0.2)', textColor: '#ffd740' },
];

const SEEDED_MEMBER_EMAILS = new Set([
  'alex@example.com',
  'sara@example.com',
  'omar@example.com',
]);

export function initialsFromName(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export function mapServerRoleToAdminRole(serverRole, professionalType = '') {
  if (serverRole === 'admin') return 'Admin';
  if (serverRole === 'professional') {
    return String(professionalType).includes('Nutritionist') ? 'Nutritionist' : 'Coach';
  }
  return 'Member';
}

export function defaultPermissionsFor(adminRole, isActive = true) {
  if (!isActive) {
    return {
      canPost: false,
      canComment: false,
      canCreateWorkouts: false,
      canAcceptBookings: false,
      canMessage: false,
    };
  }
  return {
    canPost: true,
    canComment: true,
    canCreateWorkouts: true,
    canAcceptBookings: adminRole === 'Coach' || adminRole === 'Nutritionist' || adminRole === 'Admin',
    canMessage: true,
  };
}

export function mapServerUserToAdminUser(serverUser, existing = null) {
  const numericId = Number(serverUser.id);
  const id = Number.isNaN(numericId) ? serverUser.id : numericId;
  const theme = AVATAR_THEMES[Math.abs(Number(id) || 0) % AVATAR_THEMES.length];
  const adminRole = mapServerRoleToAdminRole(serverUser.role, serverUser.professionalType);
  const isActive = serverUser.isActive !== false;
  const emailLower = String(serverUser.email || '').toLowerCase();

  let status;
  if (!isActive) {
    status = existing?.status === 'Banned' ? 'Banned' : 'Suspended';
  } else {
    status = existing?.status === 'Under Review' ? 'Under Review' : 'Active';
  }

  let validity;
  if (serverUser.role === 'admin') {
    validity = 'Verified & Valid';
  } else if (serverUser.role === 'professional') {
    if (serverUser.verified) {
      validity = 'Verified & Valid';
    } else if (existing?.validity === 'Validity Revoked') {
      validity = 'Validity Revoked';
    } else {
      validity = 'Pending Verification';
    }
  } else if (existing?.isRealAccount && existing?.validity) {
    validity = existing.validity;
  } else if (SEEDED_MEMBER_EMAILS.has(emailLower)) {
    validity = existing?.validity || 'Verified & Valid';
  } else {
    validity = 'Unverified';
  }

  const defaultTrust = serverUser.role === 'admin' ? 100 : serverUser.verified ? 95 : 85;
  const trustScore = existing?.isRealAccount && typeof existing.trustScore === 'number'
    ? existing.trustScore
    : defaultTrust;

  return {
    id,
    isRealAccount: true,
    serverRole: serverUser.role || 'member',
    name: serverUser.fullName || existing?.name || 'Member',
    email: serverUser.email || existing?.email || '',
    initials: initialsFromName(serverUser.fullName || existing?.name || 'U'),
    avatarColor: existing?.isRealAccount && existing?.avatarColor ? existing.avatarColor : theme.avatarColor,
    textColor: existing?.isRealAccount && existing?.textColor ? existing.textColor : theme.textColor,
    role: adminRole,
    status,
    validity,
    validityExpiry: existing?.validityExpiry || (validity === 'Verified & Valid' ? '2027-10-15' : 'N/A'),
    validityNotes: existing?.validityNotes || (
      serverUser.role === 'admin'
        ? 'Platform administrator account.'
        : serverUser.verified
          ? 'Verified credentials on file.'
          : serverUser.role === 'professional'
            ? 'Professional credentials awaiting administrator verification.'
            : 'Registered member account.'
    ),
    trustScore,
    joined: serverUser.dateJoined || existing?.joined || new Date().toISOString(),
    bio: serverUser.bio ?? existing?.bio ?? '',
    activityLevel: serverUser.activityLevel || existing?.activityLevel || '',
    specialty: serverUser.professionalType || existing?.specialty || (serverUser.role === 'admin' ? 'Platform Administration' : 'Member'),
    hourlyRate: Number(serverUser.application?.monthlyRate) || existing?.hourlyRate || 0,
    permissions: existing?.permissions || defaultPermissionsFor(adminRole, isActive),
    stats: existing?.stats || { posts: 0, workouts: 0, clients: 0, reviewsReceived: 0 },
    warnings: Array.isArray(existing?.warnings) ? existing.warnings : [],
    reviews: Array.isArray(existing?.reviews) ? existing.reviews : [],
  };
}

export function mergeServerUsersIntoStore(store, serverUsers, siteSettings = null) {
  const next = { ...store };

  if (Array.isArray(serverUsers)) {
    const prevUsers = Array.isArray(store.users) ? store.users : [];
    next.users = serverUsers.map((su) => {
      const byRealId = prevUsers.find((u) => u.isRealAccount && String(u.id) === String(su.id));
      const byEmail = prevUsers.find(
        (u) => String(u.email || '').toLowerCase() === String(su.email || '').toLowerCase()
      );
      return mapServerUserToAdminUser(su, byRealId || byEmail || null);
    });

    // Also surface any real professional sign-up applications in Applications.
    const applications = Array.isArray(store.applications) ? [...store.applications] : [];
    for (const su of serverUsers) {
      if (su.role !== 'professional' || !su.application || typeof su.application !== 'object') continue;
      const hasDetails = Boolean(
        su.application.certifications ||
        su.application.experience ||
        (Array.isArray(su.application.specialties) && su.application.specialties.length)
      );
      if (!hasDetails) continue;
      const existingIdx = applications.findIndex(
        (app) =>
          String(app.realUserId) === String(su.id) ||
          String(app.email || '').toLowerCase() === String(su.email || '').toLowerCase()
      );
      const appRecord = {
        id: existingIdx !== -1 ? applications[existingIdx].id : 100000 + (Number(su.id) || Date.now()),
        realUserId: Number(su.id) || su.id,
        name: su.fullName,
        initials: initialsFromName(su.fullName),
        email: su.email,
        type: su.professionalType || 'Personal Trainer',
        experience: su.application.experience || '1-2 years',
        certifications: su.application.certifications || 'Submitted credentials',
        summary:
          su.bio ||
          (Array.isArray(su.application.specialties) && su.application.specialties.length
            ? `Specialties: ${su.application.specialties.join(', ')}`
            : 'Professional account registration awaiting credential verification.'),
        submitted: String(su.dateJoined || new Date().toISOString()).slice(0, 10),
        status: existingIdx !== -1 && applications[existingIdx].status === 'rejected' && !su.verified
          ? 'rejected'
          : su.verified
            ? 'approved'
            : 'pending',
        notes: existingIdx !== -1 && applications[existingIdx].notes
          ? applications[existingIdx].notes
          : su.application.phone
            ? `Phone: ${su.application.phone}`
            : '',
      };
      if (existingIdx !== -1) {
        applications[existingIdx] = { ...applications[existingIdx], ...appRecord };
      } else {
        applications.unshift(appRecord);
      }
    }
    next.applications = applications;
  }

  if (siteSettings && typeof siteSettings === 'object') {
    next.settings = {
      ...(next.settings || {}),
      ...(siteSettings.announcement ? { announcement: { ...(next.settings?.announcement || {}), ...siteSettings.announcement } } : {}),
      ...(typeof siteSettings.allowRegistration === 'boolean' ? { allowRegistration: siteSettings.allowRegistration } : {}),
      ...(typeof siteSettings.aiAssistantEnabled === 'boolean' ? { aiAssistantEnabled: siteSettings.aiAssistantEnabled } : {}),
      ...(siteSettings.siteName ? { siteName: siteSettings.siteName } : {}),
    };
  }

  return next;
}
