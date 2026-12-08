import { api } from '../api/client.js';
import { ADMIN_USERS_KEY, SITE_SETTINGS_KEY, push, readSession } from '../api/sync.js';
import { mapServerUserToAdminUser, mergeServerUsersIntoStore } from './admin-users-sync.js';
/* ============================================================
   LOCKED-IN — Central Admin Store (admin-store.js)
   ============================================================
   Provides persistent, full-control state management for all
   users, validity reviews, content, workouts, applications,
   reports, global website settings, and audit trails.
   Backed by localStorage with complete fallback defaults.
   ============================================================ */

const STORAGE_KEY = 'lockedin_admin_store_v1';

// Initial Mock Seed Data
const DEFAULT_SEED_DATA = {
  settings: {
    announcement: {
      enabled: true,
      text: 'Spring Fitness Challenge is Live! Join workouts & win pro coaching sessions.',
      type: 'primary', // 'primary', 'warning', 'danger', 'info'
    },
    maintenanceMode: false,
    allowRegistration: true,
    allowPosting: true,
    allowWorkouts: true,
    aiAssistantEnabled: true,
    autoModSensitivity: 'moderate', // 'strict', 'moderate', 'off'
    siteName: 'Locked-In Fitness',
  },

  users: [
    {
      id: 1,
      name: 'Alex Morgan',
      email: 'alex.morgan@example.com',
      initials: 'AM',
      avatarColor: 'rgba(200, 240, 74,0.2)',
      textColor: '#C8F04A',
      role: 'Coach', // Member, Coach, Nutritionist, Admin
      status: 'Active', // Active, Suspended, Banned, Under Review
      validity: 'Verified & Valid', // 'Verified & Valid', 'Pending Verification', 'Validity Revoked', 'Unverified'
      validityExpiry: '2027-10-15',
      validityNotes: 'Credentials verified: NASM-CPT, 5+ years coaching experience.',
      trustScore: 98,
      joined: '2025-08-12',
      bio: 'Certified strength and conditioning coach helping athletes achieve peak physical performance.',
      activityLevel: 'Very Active',
      specialty: 'Powerlifting & Hypertrophy',
      hourlyRate: 75,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: true,
        canMessage: true,
      },
      stats: { posts: 42, workouts: 18, clients: 26, reviewsReceived: 14 },
      warnings: [],
      reviews: [
        { id: 101, author: 'Jordan Lee', rating: 5, date: '2026-09-15', text: 'Alex transformed my bench press form in just 3 sessions. Incredible coach!', status: 'Approved' },
        { id: 102, author: 'Olivia Brooks', rating: 5, date: '2026-10-02', text: 'Super professional, attentive to injury recovery.', status: 'Approved' },
      ],
    },
    {
      id: 2,
      name: 'Jordan Lee',
      email: 'jordan@example.com',
      initials: 'JL',
      avatarColor: 'rgba(64,196,255,0.2)',
      textColor: '#40c4ff',
      role: 'Member',
      status: 'Active',
      validity: 'Verified & Valid',
      validityExpiry: '2028-01-01',
      validityNotes: 'Email and phone verified. Regular community contributor.',
      trustScore: 92,
      joined: '2025-09-03',
      bio: 'Marathon enthusiast and bodyweight training fan.',
      activityLevel: 'Active',
      specialty: 'Endurance Running',
      hourlyRate: 0,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: false,
        canMessage: true,
      },
      stats: { posts: 19, workouts: 6, clients: 0, reviewsReceived: 2 },
      warnings: [],
      reviews: [
        { id: 103, author: 'Alex Morgan', rating: 5, date: '2026-08-10', text: 'Great running partner and enthusiastic participant in our club.', status: 'Approved' },
      ],
    },
    {
      id: 3,
      name: 'Samira Patel',
      email: 'samira@example.com',
      initials: 'SP',
      avatarColor: 'rgba(192,132,252,0.2)',
      textColor: '#c084fc',
      role: 'Nutritionist',
      status: 'Active',
      validity: 'Verified & Valid',
      validityExpiry: '2027-06-30',
      validityNotes: 'Master of Science in Clinical Nutrition, Registered Dietitian (RD).',
      trustScore: 99,
      joined: '2025-07-21',
      bio: 'Registered Sports Dietitian passionate about evidence-based nutrition and flexible dieting.',
      activityLevel: 'Very Active',
      specialty: 'Sports Dietetics & Macros',
      hourlyRate: 90,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: true,
        canMessage: true,
      },
      stats: { posts: 35, workouts: 12, clients: 31, reviewsReceived: 19 },
      warnings: [],
      reviews: [
        { id: 104, author: 'Marcus Chen', rating: 5, date: '2026-09-20', text: 'Samira created a game-changing meal plan for my contest prep.', status: 'Approved' },
      ],
    },
    {
      id: 4,
      name: 'Marcus Chen',
      email: 'marcus@example.com',
      initials: 'MC',
      avatarColor: 'rgba(255,145,0,0.2)',
      textColor: '#ff9100',
      role: 'Coach',
      status: 'Active',
      validity: 'Verified & Valid',
      validityExpiry: '2027-11-20',
      validityNotes: 'CSCS certified, 8 years elite athletic conditioning.',
      trustScore: 95,
      joined: '2025-10-01',
      bio: 'Functional strength, mobility, and injury resilience specialist.',
      activityLevel: 'Active',
      specialty: 'Mobility & Calisthenics',
      hourlyRate: 80,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: true,
        canMessage: true,
      },
      stats: { posts: 28, workouts: 22, clients: 18, reviewsReceived: 9 },
      warnings: [],
      reviews: [
        { id: 105, author: 'Sara Ahmed', rating: 5, date: '2026-09-01', text: 'His mobility drills completely fixed my shoulder pain.', status: 'Approved' },
      ],
    },
    {
      id: 5,
      name: 'Olivia Brooks',
      email: 'olivia@example.com',
      initials: 'OB',
      avatarColor: 'rgba(200, 240, 74,0.2)',
      textColor: '#C8F04A',
      role: 'Member',
      status: 'Active',
      validity: 'Unverified',
      validityExpiry: 'N/A',
      validityNotes: 'Pending ID upload for verified member badge.',
      trustScore: 84,
      joined: '2026-01-15',
      bio: 'Beginner looking to get consistent with strength training.',
      activityLevel: 'Moderately Active',
      specialty: 'Beginner Fitness',
      hourlyRate: 0,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: false,
        canMessage: true,
      },
      stats: { posts: 8, workouts: 4, clients: 0, reviewsReceived: 1 },
      warnings: [],
      reviews: [],
    },
    {
      id: 6,
      name: 'Derek Williams',
      email: 'derek@example.com',
      initials: 'DW',
      avatarColor: 'rgba(255,82,82,0.2)',
      textColor: '#ff5252',
      role: 'Member',
      status: 'Suspended',
      validity: 'Validity Revoked',
      validityExpiry: 'Expired',
      validityNotes: 'Revoked due to repeated promotional spam and unverified claims.',
      trustScore: 35,
      joined: '2025-11-08',
      bio: 'Fitness and supplements marketer.',
      activityLevel: 'Inactive',
      specialty: 'Supplements',
      hourlyRate: 0,
      permissions: {
        canPost: false,
        canComment: false,
        canCreateWorkouts: false,
        canAcceptBookings: false,
        canMessage: false,
      },
      stats: { posts: 14, workouts: 0, clients: 0, reviewsReceived: 3 },
      warnings: [
        { date: '2026-09-28', note: 'Warning issued for unsolicited promotional links in community feed.' },
        { date: '2026-10-10', note: 'Account suspended for 14 days after spam report #1.' },
      ],
      reviews: [
        { id: 106, author: 'Alex Morgan', rating: 1, date: '2026-10-09', text: 'Posting false supplement claims in comments.', status: 'Flagged' },
      ],
    },
    {
      id: 7,
      name: 'Nina Rossi',
      email: 'admin@lockedin.com',
      initials: 'NR',
      avatarColor: 'rgba(255,215,64,0.2)',
      textColor: '#ffd740',
      role: 'Admin',
      status: 'Active',
      validity: 'Verified & Valid',
      validityExpiry: 'Lifetime / Permanent',
      validityNotes: 'Head of Platform Operations & Safety.',
      trustScore: 100,
      joined: '2025-06-01',
      bio: 'Head of Safety, Community Integrity, and Platform Operations at Locked-In.',
      activityLevel: 'Administrative',
      specialty: 'System Administration',
      hourlyRate: 0,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: true,
        canMessage: true,
      },
      stats: { posts: 12, workouts: 15, clients: 0, reviewsReceived: 8 },
      warnings: [],
      reviews: [],
    },
    {
      id: 8,
      name: 'Tom Jackson',
      email: 'tom@example.com',
      initials: 'TJ',
      avatarColor: 'rgba(158,158,158,0.2)',
      textColor: '#b0bec5',
      role: 'Member',
      status: 'Under Review',
      validity: 'Pending Verification',
      validityExpiry: 'Pending',
      validityNotes: 'Reported for dangerous crash diet advice. Investigation in progress.',
      trustScore: 50,
      joined: '2025-12-20',
      bio: 'Trying different diets to lose weight quickly.',
      activityLevel: 'Lightly Active',
      specialty: 'Dieting',
      hourlyRate: 0,
      permissions: {
        canPost: false,
        canComment: true,
        canCreateWorkouts: false,
        canAcceptBookings: false,
        canMessage: true,
      },
      stats: { posts: 5, workouts: 2, clients: 0, reviewsReceived: 0 },
      warnings: [
        { date: '2026-10-08', note: 'Post flagged for severe calorie restriction advice.' },
      ],
      reviews: [],
    },
    {
      id: 9,
      name: 'Sara Ahmed',
      email: 'sara@example.com',
      initials: 'SA',
      avatarColor: 'rgba(200, 240, 74,0.2)',
      textColor: '#C8F04A',
      role: 'Member',
      status: 'Active',
      validity: 'Verified & Valid',
      validityExpiry: '2027-04-12',
      validityNotes: 'ID verified. Verified Member Badge.',
      trustScore: 90,
      joined: '2026-02-10',
      bio: 'HIIT and functional training devotee.',
      activityLevel: 'Active',
      specialty: 'HIIT & Mobility',
      hourlyRate: 0,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: false,
        canMessage: true,
      },
      stats: { posts: 11, workouts: 8, clients: 0, reviewsReceived: 2 },
      warnings: [],
      reviews: [],
    },
    {
      id: 10,
      name: 'Omar Hassan',
      email: 'omar@example.com',
      initials: 'OH',
      avatarColor: 'rgba(255,145,0,0.2)',
      textColor: '#ff9100',
      role: 'Member',
      status: 'Active',
      validity: 'Verified & Valid',
      validityExpiry: '2027-08-19',
      validityNotes: 'Active community mentor with confirmed identity.',
      trustScore: 94,
      joined: '2026-03-01',
      bio: 'Bodybuilding enthusiast focused on progressive overload and recovery.',
      activityLevel: 'Very Active',
      specialty: 'Hypertrophy Training',
      hourlyRate: 0,
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: false,
        canMessage: true,
      },
      stats: { posts: 16, workouts: 14, clients: 0, reviewsReceived: 4 },
      warnings: [],
      reviews: [],
    },
  ],

  posts: [
    {
      id: 1,
      authorId: 1,
      authorName: 'Alex Morgan',
      authorRole: 'Coach',
      authorInitials: 'AM',
      title: 'The 3 Non-Negotiables for Muscle Growth',
      content: 'If you are not making progress, 90% of the time it comes down to: 1) Progressive overload tracking, 2) Eating at least 1.6g protein per kg of bodyweight, 3) 7-8 hours of quality sleep. Master these before worrying about fancy workout splits!',
      category: 'tips',
      tags: ['hypertrophy', 'muscle-building', 'fundamentals'],
      date: '2026-10-14T10:30:00Z',
      likes: 84,
      commentsCount: 16,
      isPinned: true,
      commentsLocked: false,
      status: 'Published', // Published, Hidden, Flagged
    },
    {
      id: 2,
      authorId: 3,
      authorName: 'Samira Patel',
      authorRole: 'Nutritionist',
      authorInitials: 'SP',
      title: 'Pre-Workout Fuel: Carbs vs Fasting',
      content: 'Eating a fast-digesting carbohydrate meal 45-60 minutes before training significantly increases endurance and power output during high-intensity training. Bananas, rice cakes with honey, or oatmeal are top tier choices.',
      category: 'nutrition',
      tags: ['nutrition', 'fuel', 'pre-workout'],
      date: '2026-10-13T14:15:00Z',
      likes: 62,
      commentsCount: 9,
      isPinned: false,
      commentsLocked: false,
      status: 'Published',
    },
    {
      id: 3,
      authorId: 6,
      authorName: 'Derek Williams',
      authorRole: 'Member',
      authorInitials: 'DW',
      title: 'Secret Supplement Stacks that Melt Fat Fast',
      content: 'Check out this external link for an exclusive fat burner formula. Guaranteed 30 lbs drop in 2 weeks with zero exercise required! Visit fastfitdrops.demo now.',
      category: 'tips',
      tags: ['supplements', 'weight-loss'],
      date: '2026-10-10T08:00:00Z',
      likes: 2,
      commentsCount: 11,
      isPinned: false,
      commentsLocked: true,
      status: 'Flagged',
    },
    {
      id: 4,
      authorId: 4,
      authorName: 'Marcus Chen',
      authorRole: 'Coach',
      authorInitials: 'MC',
      title: '15-Minute Daily Desk Mobility Routine',
      content: 'Combat tight hips and rounded shoulders with this routine: 1) Cat-Cow x 10, 2) World Greatest Stretch x 5/side, 3) Thoracic Rotations x 8/side, 4) Deep Squat Hold x 60s. Your lower back will thank you!',
      category: 'workout',
      tags: ['mobility', 'posture', 'routine'],
      date: '2026-10-12T16:45:00Z',
      likes: 95,
      commentsCount: 22,
      isPinned: true,
      commentsLocked: false,
      status: 'Published',
    },
    {
      id: 5,
      authorId: 2,
      authorName: 'Jordan Lee',
      authorRole: 'Member',
      authorInitials: 'JL',
      title: 'Hit a 5K Personal Best This Morning!',
      content: 'Pushed through the mental barrier and clocked 21:42 today. Consistency over the past 4 months is finally showing on the road.',
      category: 'progress',
      tags: ['running', 'pr', '5k'],
      date: '2026-10-11T09:20:00Z',
      likes: 71,
      commentsCount: 14,
      isPinned: false,
      commentsLocked: false,
      status: 'Published',
    },
  ],

  comments: [
    { id: 201, postId: 1, authorId: 2, authorName: 'Jordan Lee', text: 'Tracking volume has been the biggest game changer for me. Highly agree!', date: '2026-10-14T11:00:00Z', flagged: false },
    { id: 202, postId: 1, authorId: 5, authorName: 'Olivia Brooks', text: 'How do you recommend tracking sleep quality accurately without expensive gadgets?', date: '2026-10-14T12:30:00Z', flagged: false },
    { id: 203, postId: 3, authorId: 1, authorName: 'Alex Morgan', text: 'This is unsafe medical misinformation. Do not buy unregulated supplements.', date: '2026-10-10T08:45:00Z', flagged: false },
    { id: 204, postId: 3, authorId: 6, authorName: 'Derek Williams', text: 'Don’t knock it till you try it bro! Click my link for discount code.', date: '2026-10-10T09:00:00Z', flagged: true },
    { id: 205, postId: 4, authorId: 9, authorName: 'Sara Ahmed', text: 'Did this right before my workout and felt so much looser.', date: '2026-10-12T18:00:00Z', flagged: false },
  ],

  exercises: [
    { id: 1, name: 'Barbell Back Squat', muscle: 'Quadriceps & Glutes', equipment: 'Barbell & Rack', difficulty: 'Intermediate', instructions: 'Keep chest proud, core braced, descend until hips are parallel to knees.', featured: true },
    { id: 2, name: 'Romanian Deadlift', muscle: 'Hamstrings & Posterior Chain', equipment: 'Barbell or Dumbbells', difficulty: 'Intermediate', instructions: 'Hinge at the hips, maintaining a flat back and slight knee bend.', featured: true },
    { id: 3, name: 'Barbell Bench Press', muscle: 'Chest & Triceps', equipment: 'Bench & Barbell', difficulty: 'Beginner', instructions: 'Retract shoulder blades, touch mid-chest, drive bar upwards.', featured: true },
    { id: 4, name: 'Pull-Up', muscle: 'Lats & Biceps', equipment: 'Pull-up Bar', difficulty: 'Intermediate', instructions: 'Full range of motion, drive elbows downward and depress scapula.', featured: true },
    { id: 5, name: 'Overhead Shoulder Press', muscle: 'Deltoids', equipment: 'Barbell or Dumbbells', difficulty: 'Intermediate', instructions: 'Press vertically, clear head, lock elbows out at top.', featured: false },
    { id: 6, name: 'Bulgarian Split Squat', muscle: 'Quads & Glutes', equipment: 'Dumbbells & Bench', difficulty: 'Advanced', instructions: 'Elevate rear foot, lower hips smoothly, keep front knee tracking over toes.', featured: false },
    { id: 7, name: 'Plank with Shoulder Tap', muscle: 'Core & Stabilizers', equipment: 'Bodyweight', difficulty: 'Beginner', instructions: 'Maintain rigid pelvis, alternate tapping opposite shoulders without swaying.', featured: false },
    { id: 8, name: 'Incline Dumbbell Curl', muscle: 'Biceps Brachii', equipment: 'Incline Bench & Dumbbells', difficulty: 'Beginner', instructions: 'Allow full bicep stretch at bottom, curl without swinging elbows.', featured: false },
  ],

  applications: [
    {
      id: 1,
      name: 'Sarah Kim',
      initials: 'SK',
      email: 'sarah.kim@example.com',
      type: 'Personal Trainer',
      experience: '6 years',
      certifications: 'NASM-CPT, ACE Certified, CrossFit Level 2',
      summary: 'Specializing in functional training and Olympic weightlifting. Former collegiate athlete with extensive coaching experience.',
      submitted: '2026-10-08',
      status: 'pending', // pending, approved, rejected
      notes: '',
    },
    {
      id: 2,
      name: 'Dr. James Park',
      initials: 'JP',
      email: 'j.park@example.com',
      type: 'Sports Nutritionist',
      experience: '10 years',
      certifications: 'PhD Sports Nutrition, ISSN CISSN, Registered Dietitian',
      summary: 'Published researcher in sports nutrition with 15+ peer-reviewed papers. Elite endurance athlete nutritional consultant.',
      submitted: '2026-10-07',
      status: 'pending',
      notes: '',
    },
    {
      id: 3,
      name: 'Maria Gonzalez',
      initials: 'MG',
      email: 'maria.g@example.com',
      type: 'Yoga Instructor',
      experience: '8 years',
      certifications: 'RYT-500, Yoga Alliance E-RYT, Prenatal Yoga Certified',
      summary: 'Experienced yoga teacher specializing in mobility, Vinyasa, and restorative mindfulness for athletes.',
      submitted: '2026-10-05',
      status: 'pending',
      notes: '',
    },
    {
      id: 4,
      name: 'Ryan O\'Brien',
      initials: 'RO',
      email: 'ryan.ob@example.com',
      type: 'Physiotherapist',
      experience: '12 years',
      certifications: 'DPT, Orthopedic Certified Specialist (OCS), CSCS',
      summary: 'Doctor of Physical Therapy working with sports rehabilitation and corrective movement protocols.',
      submitted: '2026-10-02',
      status: 'pending',
      notes: '',
    },
  ],

  reports: [
    {
      id: 1,
      type: 'Post',
      targetName: 'Derek Williams',
      targetInitials: 'DW',
      targetId: 3, // post ID 3
      reason: 'Spam / Misleading Content',
      description: 'User is repeatedly posting links to an external supplement store making false rapid fat-loss claims.',
      contentPreview: '"Check out this external link for an exclusive fat burner formula. Guaranteed 30 lbs drop in 2 weeks…"',
      reportedBy: 'Alex Morgan',
      date: '2026-10-10',
      status: 'open', // open, under-review, resolved
      priority: 'high',
      actionTaken: '',
    },
    {
      id: 2,
      type: 'Comment',
      targetName: 'Derek Williams',
      targetInitials: 'DW',
      targetId: 204, // comment ID 204
      reason: 'Harassment & Spam',
      description: 'Persistent unsolicited spam link in replies to coach posts.',
      contentPreview: '"Don’t knock it till you try it bro! Click my link for discount code."',
      reportedBy: 'Olivia Brooks',
      date: '2026-10-09',
      status: 'open',
      priority: 'high',
      actionTaken: '',
    },
    {
      id: 3,
      type: 'Post',
      targetName: 'Tom Jackson',
      targetInitials: 'TJ',
      targetId: 8,
      reason: 'Dangerous Health Advice',
      description: 'Post recommends crash 500-calorie fasting diets for beginners.',
      contentPreview: '"Eat only 500 calories a day for a month straight to shred…"',
      reportedBy: 'Samira Patel',
      date: '2026-10-08',
      status: 'under-review',
      priority: 'medium',
      actionTaken: '',
    },
    {
      id: 4,
      type: 'User',
      targetName: 'FitBot2026',
      targetInitials: 'FB',
      targetId: 99,
      reason: 'Automated Account / Bot',
      description: 'Account created 2 days ago, mass-spamming identical promotional messages.',
      contentPreview: 'Multiple identical promotional comments across user profiles.',
      reportedBy: 'Marcus Chen',
      date: '2026-10-07',
      status: 'resolved',
      priority: 'low',
      actionTaken: 'Account banned and automated comments purged.',
    },
  ],

  auditLog: [
    { id: 1, timestamp: '2026-10-16T18:30:00Z', admin: 'Nina Rossi', action: 'Granted Validity', target: 'Alex Morgan (Coach)', details: 'Validity renewed until Oct 2027 based on updated NASM credentials.', severity: 'success' },
    { id: 2, timestamp: '2026-10-16T16:15:00Z', admin: 'Nina Rossi', action: 'Suspended Account', target: 'Derek Williams (Member)', details: 'Account suspended for 14 days following commercial spam violations.', severity: 'danger' },
    { id: 3, timestamp: '2026-10-16T14:00:00Z', admin: 'Nina Rossi', action: 'Updated Site Banner', target: 'Global Settings', details: 'Activated announcement banner for Spring Fitness Challenge.', severity: 'info' },
    { id: 4, timestamp: '2026-10-15T11:20:00Z', admin: 'Nina Rossi', action: 'Approved Application', target: 'Sofia Larsson (Coach)', details: 'Application approved with Coach status and full verified credentials.', severity: 'success' },
  ],
};

function readCachedJson(storage, key) {
  try {
    const raw = storage?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedJson(storage, key, value) {
  try {
    if (value === null || value === undefined) storage?.removeItem(key);
    else storage?.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function currentAdminLabel() {
  const saved = readSession();
  return saved?.profile?.fullName ? `${saved.profile.fullName} (Admin)` : 'Nina Rossi (Admin)';
}

function recordAudit(store, action, target, details, severity = 'info') {
  if (!Array.isArray(store.auditLog)) store.auditLog = [];
  const entry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    admin: currentAdminLabel(),
    action,
    target,
    details,
    severity,
  };
  store.auditLog.unshift(entry);
  if (store.auditLog.length > 150) store.auditLog.length = 150;
  return entry;
}

// Store Manager
export const AdminStore = {
  getStore() {
    let base;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      base = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
    } catch {
      base = JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
    }
    const cachedUsers = readCachedJson(globalThis.sessionStorage, ADMIN_USERS_KEY);
    const cachedSettings = readCachedJson(globalThis.sessionStorage, SITE_SETTINGS_KEY);
    if (Array.isArray(cachedUsers) || cachedSettings) {
      return mergeServerUsersIntoStore(base, cachedUsers, cachedSettings);
    }
    return base;
  },

  saveStore(data, delay = 600) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (data?.settings) {
        writeCachedJson(globalThis.sessionStorage, SITE_SETTINGS_KEY, {
          announcement: data.settings.announcement,
          allowRegistration: data.settings.allowRegistration,
          aiAssistantEnabled: data.settings.aiAssistantEnabled,
          siteName: data.settings.siteName,
        });
      }
      push('adminStore', data, delay);
      window.dispatchEvent(new CustomEvent('lockedin:admin-store-updated', { detail: data }));
      return true;
    } catch (e) {
      console.error('Failed to save Admin Store to localStorage:', e);
      return false;
    }
  },

  async syncUsersFromServer() {
    const [serverUsers, siteSettings] = await Promise.all([
      api('/site/users/'),
      api('/site/settings/').catch(() => null),
    ]);
    writeCachedJson(globalThis.sessionStorage, ADMIN_USERS_KEY, serverUsers);
    if (siteSettings) {
      writeCachedJson(globalThis.sessionStorage, SITE_SETTINGS_KEY, siteSettings);
    }
    const merged = this.getStore();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore localStorage quota issues
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lockedin:admin-users-synced', { detail: merged }));
    }
    return merged.users;
  },

  updateCachedServerUser(serverUser) {
    const list = readCachedJson(globalThis.sessionStorage, ADMIN_USERS_KEY);
    if (!Array.isArray(list)) return;
    const idx = list.findIndex((item) => String(item.id) === String(serverUser.id));
    if (idx !== -1) list[idx] = serverUser;
    else list.unshift(serverUser);
    writeCachedJson(globalThis.sessionStorage, ADMIN_USERS_KEY, list);
  },

  removeCachedServerUser(userId) {
    const list = readCachedJson(globalThis.sessionStorage, ADMIN_USERS_KEY);
    if (!Array.isArray(list)) return;
    writeCachedJson(
      globalThis.sessionStorage,
      ADMIN_USERS_KEY,
      list.filter((item) => String(item.id) !== String(userId))
    );
  },

  resetStore() {
    const cachedUsers = readCachedJson(globalThis.sessionStorage, ADMIN_USERS_KEY);
    const fresh = mergeServerUsersIntoStore(
      JSON.parse(JSON.stringify(DEFAULT_SEED_DATA)),
      cachedUsers,
      null
    );
    this.saveStore(fresh, 100);
    return fresh;
  },

  log(action, target, details, severity = 'info') {
    const store = this.getStore();
    const entry = recordAudit(store, action, target, details, severity);
    this.saveStore(store);
    return entry;
  },

  // ─── USER CONTROLS ─────────────────────────────────────────
  getUsers() {
    return this.getStore().users;
  },

  getUser(id) {
    return this.getStore().users.find(u => String(u.id) === String(id)) || null;
  },

  async createServerUser(userData) {
    const created = await api('/site/users/', {
      method: 'POST',
      body: {
        fullName: userData.name,
        email: userData.email,
        adminRole: userData.role,
        bio: userData.bio || '',
        password: userData.password || '',
        verified: userData.validity === 'Verified & Valid',
      },
    });
    this.updateCachedServerUser(created);
    const store = this.getStore();
    const idx = store.users.findIndex((u) => String(u.id) === String(created.id));
    const mapped = {
      ...mapServerUserToAdminUser(created, idx !== -1 ? store.users[idx] : null),
      validity: userData.validity || 'Verified & Valid',
    };
    if (idx !== -1) store.users[idx] = mapped;
    else store.users.unshift(mapped);
    recordAudit(store, 'Created User Account', `${mapped.name} (${mapped.role})`, 'Directly provisioned by administrator.', 'success');
    this.saveStore(store);
    return mapped;
  },

  saveUser(userData) {
    const store = this.getStore();
    const idx = store.users.findIndex(u => String(u.id) === String(userData.id));
    if (idx !== -1) {
      const target = store.users[idx];
      store.users[idx] = {
        ...target,
        ...userData,
        initials: userData.name
          ? userData.name.trim().split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase()
          : target.initials,
      };
      recordAudit(store, 'Updated User Details', `${userData.name} (${userData.role})`, 'Admin edited user profile and permissions.', 'info');
      this.saveStore(store);
      if (target.isRealAccount) {
        api(`/site/users/${encodeURIComponent(target.id)}/`, {
          method: 'PATCH',
          body: {
            fullName: userData.name,
            email: userData.email,
            adminRole: userData.role,
            bio: userData.bio ?? '',
          },
        }).then((updated) => this.updateCachedServerUser(updated)).catch(() => {});
      }
      return true;
    }
    const newUser = {
      id: Date.now(),
      initials: userData.name ? userData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U',
      avatarColor: 'rgba(200, 240, 74,0.2)',
      textColor: '#C8F04A',
      joined: new Date().toISOString().split('T')[0],
      status: 'Active',
      validity: 'Verified & Valid',
      validityExpiry: '2027-10-15',
      trustScore: 90,
      stats: { posts: 0, workouts: 0, clients: 0, reviewsReceived: 0 },
      warnings: [],
      reviews: [],
      permissions: {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: userData.role === 'Coach' || userData.role === 'Nutritionist',
        canMessage: true,
      },
      ...userData,
    };
    store.users.unshift(newUser);
    recordAudit(store, 'Created User Account', `${newUser.name} (${newUser.role})`, 'Directly provisioned by administrator.', 'success');
    this.saveStore(store);
    return true;
  },

  grantValidity(userId, { validity = 'Verified & Valid', expiry = '2027-10-15', notes = '', trustScore = 95 } = {}) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;

    user.validity = validity;
    user.validityExpiry = expiry;
    user.validityNotes = notes || 'Validity granted and verified by platform administrator.';
    user.trustScore = Math.min(100, Math.max(0, Number(trustScore) || 95));
    const reactivated = user.status === 'Suspended' || user.status === 'Under Review';
    if (reactivated) {
      user.status = 'Active';
    }

    recordAudit(store, 'Granted Validity Badge', `${user.name} (${user.role})`, `Status: ${validity}, Expiry: ${expiry}. Notes: ${user.validityNotes}`, 'success');
    this.saveStore(store);
    if (user.isRealAccount) {
      api(`/site/users/${encodeURIComponent(user.id)}/`, {
        method: 'PATCH',
        body: {
          verified: validity === 'Verified & Valid',
          ...(reactivated ? { isActive: true } : {}),
        },
      }).then((updated) => this.updateCachedServerUser(updated)).catch(() => {});
    }
    return user;
  },

  revokeValidity(userId, reason = 'Administrative review / policy enforcement') {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;

    user.validity = 'Validity Revoked';
    user.validityExpiry = 'Expired / Revoked';
    user.validityNotes = `Revoked by Admin: ${reason}`;
    user.trustScore = Math.max(10, user.trustScore - 40);

    // Restrict sensitive capabilities
    if (user.permissions) {
      user.permissions.canAcceptBookings = false;
      user.permissions.canPost = false;
    }

    recordAudit(store, 'Revoked Validity Badge', `${user.name} (${user.role})`, `Reason: ${reason}`, 'danger');
    this.saveStore(store);
    if (user.isRealAccount) {
      api(`/site/users/${encodeURIComponent(user.id)}/`, {
        method: 'PATCH',
        body: { verified: false },
      }).then((updated) => this.updateCachedServerUser(updated)).catch(() => {});
    }
    return user;
  },

  async setUserStatusServer(userId, status) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;
    if (user.isRealAccount) {
      const isActive = status !== 'Suspended' && status !== 'Banned';
      const updated = await api(`/site/users/${encodeURIComponent(user.id)}/`, {
        method: 'PATCH',
        body: { isActive },
      });
      this.updateCachedServerUser(updated);
    }
    return this.setUserStatus(userId, status);
  },

  setUserStatus(userId, status) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;

    const prevStatus = user.status;
    user.status = status;
    if (status === 'Suspended' || status === 'Banned') {
      user.permissions = {
        canPost: false,
        canComment: false,
        canCreateWorkouts: false,
        canAcceptBookings: false,
        canMessage: false,
      };
    } else if (status === 'Active') {
      user.permissions = {
        canPost: true,
        canComment: true,
        canCreateWorkouts: true,
        canAcceptBookings: user.role === 'Coach' || user.role === 'Nutritionist',
        canMessage: true,
      };
    }

    const severity = status === 'Active' ? 'success' : 'danger';
    recordAudit(store, `Changed User Status: ${status}`, `${user.name} (${user.role})`, `Status updated from ${prevStatus} to ${status}.`, severity);
    this.saveStore(store);
    return user;
  },

  updatePermissions(userId, permissions) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;

    user.permissions = { ...user.permissions, ...permissions };
    recordAudit(store, 'Updated User Permissions', `${user.name}`, `Set permissions: ${JSON.stringify(permissions)}`, 'info');
    this.saveStore(store);
    return user;
  },

  issueWarning(userId, note) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;

    if (!user.warnings) user.warnings = [];
    const warningObj = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      note,
      issuedBy: currentAdminLabel(),
    };
    user.warnings.push(warningObj);
    user.trustScore = Math.max(10, user.trustScore - 15);

    recordAudit(store, 'Issued Official Warning', `${user.name}`, `Warning: ${note}`, 'warning');
    this.saveStore(store);
    return user;
  },

  async deleteServerUser(userId) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;
    if (user.isRealAccount) {
      await api(`/site/users/${encodeURIComponent(user.id)}/`, { method: 'DELETE' });
      this.removeCachedServerUser(user.id);
    }
    return this.deleteUser(userId);
  },

  deleteUser(userId) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(userId));
    if (!user) return false;

    store.users = store.users.filter(u => String(u.id) !== String(userId));
    store.posts = store.posts.filter(p => String(p.authorId) !== String(userId));
    store.comments = store.comments.filter(c => String(c.authorId) !== String(userId));

    recordAudit(store, 'Deleted User Account', `${user.name}`, 'User account and associated content permanently removed.', 'danger');
    this.saveStore(store);
    return true;
  },

  // ─── REVIEWS MANAGEMENT ────────────────────────────────────
  getAllReviews() {
    const store = this.getStore();
    const all = [];
    store.users.forEach(u => {
      (u.reviews || []).forEach(r => {
        all.push({
          ...r,
          targetUserId: u.id,
          targetUserName: u.name,
          targetUserRole: u.role,
        });
      });
    });
    return all;
  },

  updateReview(targetUserId, reviewId, updates) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(targetUserId));
    if (!user || !user.reviews) return false;

    const r = user.reviews.find(item => String(item.id) === String(reviewId));
    if (!r) return false;

    Object.assign(r, updates);
    recordAudit(store, 'Moderated User Review', `Review for ${user.name}`, `Status: ${updates.status || r.status}, Rating: ${updates.rating || r.rating}`, 'info');
    this.saveStore(store);
    return true;
  },

  deleteReview(targetUserId, reviewId) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(targetUserId));
    if (!user || !user.reviews) return false;

    user.reviews = user.reviews.filter(item => String(item.id) !== String(reviewId));
    recordAudit(store, 'Deleted User Review', `Review for ${user.name}`, `Review #${reviewId} removed by administrator.`, 'warning');
    this.saveStore(store);
    return true;
  },

  addReview(targetUserId, reviewData) {
    const store = this.getStore();
    const user = store.users.find(u => String(u.id) === String(targetUserId));
    if (!user) return false;
    if (!user.reviews) user.reviews = [];

    const newRev = {
      id: Date.now(),
      author: reviewData.author || 'Admin Review',
      rating: Number(reviewData.rating) || 5,
      date: new Date().toISOString().split('T')[0],
      text: reviewData.text || '',
      status: 'Approved',
    };
    user.reviews.unshift(newRev);
    recordAudit(store, 'Added Official Review', `Review for ${user.name}`, `Admin commended/reviewed user with ${newRev.rating} stars.`, 'success');
    this.saveStore(store);
    return newRev;
  },

  // ─── COMMUNITY POSTS MANAGEMENT ────────────────────────────
  getPosts() {
    return this.getStore().posts;
  },

  savePost(postData) {
    const store = this.getStore();
    const idx = store.posts.findIndex(p => p.id === Number(postData.id));
    if (idx !== -1) {
      store.posts[idx] = { ...store.posts[idx], ...postData };
      this.log('Edited Community Post', `Post #${postData.id}: "${postData.title}"`, `Admin modified post content/tags.`, 'info');
    } else {
      const newPost = {
        id: Date.now(),
        authorId: 7, // Nina Rossi
        authorName: 'Nina Rossi (Admin)',
        authorRole: 'Admin',
        authorInitials: 'NR',
        likes: 0,
        commentsCount: 0,
        isPinned: false,
        commentsLocked: false,
        status: 'Published',
        date: new Date().toISOString(),
        ...postData,
      };
      store.posts.unshift(newPost);
      this.log('Created Announcement Post', `"${newPost.title}"`, `Official post published by administrator.`, 'success');
    }
    this.saveStore(store);
    return true;
  },

  deletePost(postId) {
    const store = this.getStore();
    const post = store.posts.find(p => p.id === Number(postId));
    if (!post) return false;

    store.posts = store.posts.filter(p => p.id !== Number(postId));
    // Also delete comments on this post
    store.comments = store.comments.filter(c => c.postId !== Number(postId));

    this.log('Deleted Community Post', `Post #${postId}: "${post.title}"`, `Post deleted by administrator.`, 'danger');
    this.saveStore(store);
    return true;
  },

  togglePinPost(postId) {
    const store = this.getStore();
    const post = store.posts.find(p => p.id === Number(postId));
    if (!post) return false;

    post.isPinned = !post.isPinned;
    this.log(post.isPinned ? 'Pinned Post to Top' : 'Unpinned Post', `"${post.title}"`, `Pin status updated.`, 'info');
    this.saveStore(store);
    return post.isPinned;
  },

  toggleLockComments(postId) {
    const store = this.getStore();
    const post = store.posts.find(p => p.id === Number(postId));
    if (!post) return false;

    post.commentsLocked = !post.commentsLocked;
    this.log(post.commentsLocked ? 'Locked Post Comments' : 'Unlocked Post Comments', `"${post.title}"`, `Comments ${post.commentsLocked ? 'locked' : 'unlocked'}.`, 'warning');
    this.saveStore(store);
    return post.commentsLocked;
  },

  // ─── COMMENTS MANAGEMENT ───────────────────────────────────
  getComments() {
    return this.getStore().comments;
  },

  deleteComment(commentId) {
    const store = this.getStore();
    const comment = store.comments.find(c => c.id === Number(commentId));
    if (!comment) return false;

    store.comments = store.comments.filter(c => c.id !== Number(commentId));
    this.log('Deleted Comment', `Author: ${comment.authorName}`, `Comment: “${comment.text.substring(0, 50)}…”`, 'warning');
    this.saveStore(store);
    return true;
  },

  // ─── WORKOUTS & EXERCISES MANAGEMENT ────────────────────────
  getExercises() {
    return this.getStore().exercises;
  },

  saveExercise(exData) {
    const store = this.getStore();
    const idx = store.exercises.findIndex(e => e.id === Number(exData.id));
    if (idx !== -1) {
      store.exercises[idx] = { ...store.exercises[idx], ...exData };
      this.log('Updated Exercise', `"${exData.name}"`, `Target: ${exData.muscle}, Difficulty: ${exData.difficulty}.`, 'info');
    } else {
      const newEx = {
        id: Date.now(),
        featured: false,
        ...exData,
      };
      store.exercises.unshift(newEx);
      this.log('Added New Exercise', `"${newEx.name}"`, `Added to platform exercise library.`, 'success');
    }
    this.saveStore(store);
    return true;
  },

  deleteExercise(id) {
    const store = this.getStore();
    const ex = store.exercises.find(e => e.id === Number(id));
    if (!ex) return false;

    store.exercises = store.exercises.filter(e => e.id !== Number(id));
    this.log('Deleted Exercise', `"${ex.name}"`, `Exercise removed from library.`, 'danger');
    this.saveStore(store);
    return true;
  },

  toggleFeatureExercise(id) {
    const store = this.getStore();
    const ex = store.exercises.find(e => e.id === Number(id));
    if (!ex) return false;

    ex.featured = !ex.featured;
    this.log(ex.featured ? 'Featured Exercise' : 'Unfeatured Exercise', `"${ex.name}"`, `Updated featured status.`, 'info');
    this.saveStore(store);
    return ex.featured;
  },

  // ─── APPLICATIONS MANAGEMENT ───────────────────────────────
  getApplications() {
    return this.getStore().applications;
  },

  submitApplication(appData) {
    const store = this.getStore();
    const newApp = {
      id: Date.now(),
      name: appData.name || 'Anonymous Coach',
      initials: (appData.name || 'AC')
        .split(' ')
        .map(n => n[0])
        .filter(Boolean)
        .join('')
        .toUpperCase()
        .substring(0, 2) || 'PR',
      email: appData.email || '',
      type: appData.type || 'Personal Trainer',
      experience: appData.experience || '1-2 years',
      certifications: appData.certifications || 'Certified Professional',
      summary: appData.bio || appData.summary || '',
      submitted: new Date().toISOString().split('T')[0],
      status: 'pending',
      notes: appData.phone ? `Phone/WhatsApp: ${appData.phone}` : '',
    };
    store.applications.unshift(newApp);
    this.log(
      'New Professional Application Submitted',
      `${newApp.name} (${newApp.type})`,
      `Application awaiting review. Certifications: ${newApp.certifications}`,
      'info'
    );
    this.saveStore(store);
    return newApp;
  },

  approveApplication(appId, notes = '') {
    const store = this.getStore();
    const app = store.applications.find(a => String(a.id) === String(appId));
    if (!app) return false;

    app.status = 'approved';
    app.notes = notes || 'Approved with verified coaching credentials.';

    // Check if user exists or provision user as verified coach
    let user = store.users.find(u =>
      (app.realUserId && String(u.id) === String(app.realUserId)) ||
      u.email.toLowerCase() === app.email.toLowerCase()
    );
    if (user) {
      user.role = app.type.includes('Nutritionist') ? 'Nutritionist' : 'Coach';
      user.validity = 'Verified & Valid';
      user.validityExpiry = '2027-10-15';
      user.validityNotes = `Approved application: ${app.certifications}`;
      user.trustScore = 98;
      if (user.permissions) user.permissions.canAcceptBookings = true;
      if (user.isRealAccount) {
        api(`/site/users/${encodeURIComponent(user.id)}/`, {
          method: 'PATCH',
          body: { verified: true },
        }).then((updated) => this.updateCachedServerUser(updated)).catch(() => {});
      }
    }

    recordAudit(store, 'Approved Professional Application', `${app.name} (${app.type})`, `Granted Coach Validity & verified credentials: ${app.certifications}`, 'success');
    this.saveStore(store);
    return true;
  },

  rejectApplication(appId, reason = '') {
    const store = this.getStore();
    const app = store.applications.find(a => String(a.id) === String(appId));
    if (!app) return false;

    app.status = 'rejected';
    app.notes = reason || 'Certifications could not be verified.';
    if (app.realUserId) {
      api(`/site/users/${encodeURIComponent(app.realUserId)}/`, {
        method: 'PATCH',
        body: { verified: false },
      }).then((updated) => this.updateCachedServerUser(updated)).catch(() => {});
    }
    recordAudit(store, 'Rejected Application', `${app.name} (${app.type})`, `Reason: ${app.notes}`, 'danger');
    this.saveStore(store);
    return true;
  },

  // ─── REPORTS & MODERATION ──────────────────────────────────
  getReports() {
    return this.getStore().reports;
  },

  fileReport({ type = 'Post', targetName = 'Community User', targetInitials = 'CU', targetId = null, reason = 'Reported Content', description = '', contentPreview = '', reportedBy = 'Community Member', priority = 'medium' }) {
    const store = this.getStore();
    const newReport = {
      id: Date.now(),
      type,
      targetName,
      targetInitials,
      targetId,
      reason,
      description: description || `Reported for: ${reason}`,
      contentPreview: contentPreview || 'No content preview available.',
      reportedBy,
      date: new Date().toISOString().split('T')[0],
      status: 'open',
      priority,
      actionTaken: '',
    };
    store.reports.unshift(newReport);
    this.log('User Filed Report', `${type} by ${targetName}`, `Reason: ${reason}`, 'warning');
    this.saveStore(store);
    return newReport;
  },

  resolveReport(reportId, actionNote = 'Reviewed and resolved by administrator') {
    const store = this.getStore();
    const r = store.reports.find(item => item.id === Number(reportId));
    if (!r) return false;

    r.status = 'resolved';
    r.actionTaken = actionNote;
    this.log('Resolved Report', `Report #${reportId} (${r.type} by ${r.targetName})`, `Resolution: ${actionNote}`, 'success');
    this.saveStore(store);
    return true;
  },

  setReportStatus(reportId, status) {
    const store = this.getStore();
    const r = store.reports.find(item => item.id === Number(reportId));
    if (!r) return false;

    r.status = status;
    this.log(`Updated Report Status: ${status}`, `Report #${reportId}`, `Status changed to ${status}.`, 'info');
    this.saveStore(store);
    return true;
  },

  // ─── GLOBAL WEBSITE SETTINGS ───────────────────────────────
  getSettings() {
    return this.getStore().settings;
  },

  updateSettings(newSettings) {
    const store = this.getStore();
    store.settings = { ...store.settings, ...newSettings };
    recordAudit(store, 'Updated Platform Settings', 'Global Configuration', `Settings updated: ${Object.keys(newSettings).join(', ')}`, 'info');
    this.saveStore(store, 50);
    return store.settings;
  },

  // ─── AUDIT LOG ─────────────────────────────────────────────
  getAuditLogs() {
    return this.getStore().auditLog;
  },
};

// Make accessible globally for all scripts
if (typeof window !== 'undefined') {
  window.AdminStore = AdminStore;
}
