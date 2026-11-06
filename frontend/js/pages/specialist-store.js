/* ============================================================
   LOCKED-IN — Specialist Pro Store (specialist-store.js)
   ============================================================ */

import { getDemoSession, isDemoProfessional } from './demo-session.js';
import { push } from '../api/sync.js';
import { getDemoProfile } from './demo-profiles.js';

function professionalIdentity() {
  const session = getDemoSession();
  if (!isDemoProfessional(session)) throw new Error('Professional account required.');
  return { session, original: getDemoProfile(session.profileId) };
}

function initialProfessionalData() {
  const { session, original } = professionalIdentity();
  return {
    profile: { ...structuredClone(DEFAULT_SPECIALIST_DATA.profile), id: session.profileId, name: session.fullName, email: session.email, role: original.professionalType, title: original.professionalType, bio: original.bio, avatar: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%232c3040'/%3E%3Ctext x='50' y='65' text-anchor='middle' font-size='48' fill='white'%3E%3F%3C/text%3E%3C/svg%3E", phone: '', certifications: '', experience: '', location: '', instagram: '', hourlyRate: 0, validity: 'Demo — not verified', rating: 0, reviewsCount: 0, specialties: [] },
    plans: [], applications: [], clients: [],
    financials: { mrr: 0, totalLifetime: 0, availableBalance: 0, averageClientValue: 0, monthlyRevenue: [], transactions: [] },
  };
}

const DEFAULT_SPECIALIST_DATA = {
  profile: {
    id: 1,
    name: 'Marcus Reid',
    title: 'NASM-CPT · Senior Strength & Hypertrophy Coach',
    role: 'Personal Trainer',
    email: 'marcus.reid@lockedin.com',
    phone: '+1 (555) 482-9102',
    avatar: '/assets/coaches/coach1.jpg',
    bio: 'Specializing in evidence-based progressive overload, powerlifting mechanics, and lean muscle hypertrophy. 8+ years coaching 200+ athletes to new lifetime PRs.',
    experience: '8 years',
    certifications: 'NASM-CPT, CSCS, USAW Level 2',
    hourlyRate: 75,
    validity: 'Verified & Valid',
    rating: 4.9,
    reviewsCount: 48,
    location: 'Los Angeles, CA / Online Worldwide',
    instagram: '@marcusreid_strength',
    specialties: ['Powerlifting', 'Strength & Hypertrophy', 'Muscle Gain', 'Fat Loss Recomp'],
  },

  plans: [
    {
      id: 'plan-1',
      name: 'Starter Foundation',
      price: 60,
      billing: '/mo',
      featured: false,
      active: true,
      applicantsCount: 14,
      enrolledCount: 9,
      description: 'Essential progressive overload programming and video form checks for motivated lifters.',
      includes: [
        '1 Custom monthly 4-day training split',
        'Bi-weekly video form checks & feedback',
        'In-app workout & set volume tracking',
        'Email Q&A support within 24 hours',
      ],
    },
    {
      id: 'plan-2',
      name: 'Pro Transformation',
      price: 110,
      billing: '/mo',
      featured: true,
      active: true,
      applicantsCount: 28,
      enrolledCount: 14,
      description: 'Comprehensive 1-on-1 coaching with custom nutrition and weekly periodization check-ins.',
      includes: [
        'Weekly program adjustments & volume periodization',
        'Custom macro targets & caloric periodization',
        'Daily WhatsApp direct coach chat access',
        'Weekly 20-minute video strategy call',
        'Full movement breakdown & technique tweaks',
        'Milestone PR tracking & deload planning',
      ],
    },
    {
      id: 'plan-3',
      name: 'Elite Athlete VIP',
      price: 180,
      billing: '/mo',
      featured: false,
      active: true,
      applicantsCount: 9,
      enrolledCount: 3,
      description: 'Highest tier bespoke coaching for competitive lifters, powerlifters, and physique athletes.',
      includes: [
        'Unlimited program revisions & competition peaking blocks',
        'Direct WhatsApp priority 24/7 hotline',
        'Complete sport nutrition & supplement stack audit',
        'Bi-weekly 45-minute Zoom deep-dive consultations',
        'Meet / competition day attempt handling protocol',
        'Bloodwork / recovery biomarker review',
      ],
    },
  ],

  applications: [
    {
      id: 201,
      name: 'David Miller',
      email: 'd.miller@gmail.com',
      avatarInitials: 'DM',
      planId: 'plan-2',
      planName: 'Pro Transformation',
      goal: 'Hypertrophy & Bench 315 lbs',
      experience: 'Intermediate (3 yrs)',
      appliedDate: '2026-10-16',
      status: 'pending',
      note: 'Stuck at a 275 lb bench press plateau for 6 months. Need strict technical form analysis and a peaked RPE progression.',
    },
    {
      id: 202,
      name: 'Chloe Bennett',
      email: 'chloe.b@outlook.com',
      avatarInitials: 'CB',
      planId: 'plan-1',
      planName: 'Starter Foundation',
      goal: 'Strength & Body Recomposition',
      experience: 'Beginner (8 months)',
      appliedDate: '2026-10-15',
      status: 'pending',
      note: 'Looking to learn deadlift and barbell squat safely without lower back discomfort. Want a structured 4-day gym split.',
    },
    {
      id: 203,
      name: 'Tariq Al-Mansoor',
      email: 'tariq.fit@gmail.com',
      avatarInitials: 'TA',
      planId: 'plan-2',
      planName: 'Pro Transformation',
      goal: 'Powerlifting Meet Prep (83kg class)',
      experience: 'Advanced (5 yrs)',
      appliedDate: '2026-10-14',
      status: 'accepted',
      note: 'Competing in regional powerlifting championship in 12 weeks. Looking for a periodized peaking cycle and RPE targets.',
    },
    {
      id: 204,
      name: 'Elena Rostova',
      email: 'elena.rostova@tech.io',
      avatarInitials: 'ER',
      planId: 'plan-3',
      planName: 'Elite Athlete VIP',
      goal: 'Bodybuilding Prep & Conditioning',
      experience: 'Advanced (4 yrs)',
      appliedDate: '2026-10-12',
      status: 'accepted',
      note: 'Looking for aggressive macro tracking, peak week protocol, and high-frequency coaching calls.',
    },
    {
      id: 205,
      name: 'Kevin Vance',
      email: 'kvance@yahoo.com',
      avatarInitials: 'KV',
      planId: 'plan-1',
      planName: 'Starter Foundation',
      goal: 'Post-Injury Knee Rehabilitation',
      experience: 'Beginner',
      appliedDate: '2026-10-09',
      status: 'declined',
      note: 'Requires immediate physical therapy clearance before starting heavy compound movements.',
    },
  ],

  clients: [
    {
      id: 301,
      name: 'Tariq Al-Mansoor',
      planName: 'Pro Transformation',
      startDate: '2026-10-14',
      adherence: 96,
      progressMetric: 'Squat +12.5kg (192.5kg)',
      nextCheckIn: 'Tomorrow, 10:00 AM',
      status: 'Active',
    },
    {
      id: 302,
      name: 'Elena Rostova',
      planName: 'Elite Athlete VIP',
      startDate: '2026-10-12',
      adherence: 100,
      progressMetric: 'Bodyfat -2.1% (61.4kg)',
      nextCheckIn: 'Friday, 2:00 PM',
      status: 'Active',
    },
    {
      id: 303,
      name: 'Jordan Lee',
      planName: 'Pro Transformation',
      startDate: '2026-09-01',
      adherence: 92,
      progressMetric: 'Bench +10kg (130kg)',
      nextCheckIn: 'Thursday, 4:30 PM',
      status: 'Active',
    },
    {
      id: 304,
      name: 'Sarah Jenkins',
      planName: 'Starter Foundation',
      startDate: '2026-08-15',
      adherence: 88,
      progressMetric: 'Deadlift +20kg (110kg)',
      nextCheckIn: 'Next Monday',
      status: 'Active',
    },
    {
      id: 305,
      name: 'Marcus Hayes',
      planName: 'Starter Foundation',
      startDate: '2026-09-10',
      adherence: 85,
      progressMetric: 'Weight -4kg (82kg)',
      nextCheckIn: 'Saturday, 11:00 AM',
      status: 'Active',
    },
  ],

  financials: {
    mrr: 4280,
    totalLifetime: 38450,
    availableBalance: 1840,
    averageClientValue: 164,
    monthlyRevenue: [
      { month: 'May', revenue: 2600, clients: 18 },
      { month: 'Jun', revenue: 3100, clients: 20 },
      { month: 'Jul', revenue: 3450, clients: 22 },
      { month: 'Aug', revenue: 3800, clients: 24 },
      { month: 'Sep', revenue: 4050, clients: 25 },
      { month: 'Oct', revenue: 4280, clients: 26 },
    ],
    transactions: [
      { id: 'TX-904', client: 'Tariq Al-Mansoor', plan: 'Pro Transformation', amount: 110, date: '2026-10-14', status: 'Settled' },
      { id: 'TX-903', client: 'Elena Rostova', plan: 'Elite Athlete VIP', amount: 180, date: '2026-10-12', status: 'Settled' },
      { id: 'TX-902', client: 'Jordan Lee', plan: 'Pro Transformation', amount: 110, date: '2026-10-02', status: 'Settled' },
      { id: 'TX-901', client: 'Marcus Hayes', plan: 'Starter Foundation', amount: 60, date: '2026-09-28', status: 'Settled' },
      { id: 'TX-900', client: 'Sarah Jenkins', plan: 'Starter Foundation', amount: 60, date: '2026-09-15', status: 'Settled' },
    ],
  },
};

export const SpecialistStore = {
  getStore() {
    try {
      const id = professionalIdentity().session.profileId;
      const raw = sessionStorage.getItem(`locked-in:pro-portal:${id}`);
      if (!raw) {
        const initial = initialProfessionalData();
        this.saveStore(initial);
        return initial;
      }
      return JSON.parse(raw);
    } catch {
      return initialProfessionalData();
    }
  },

  saveStore(data) {
    try {
      const id = professionalIdentity().session.profileId;
      sessionStorage.setItem(`locked-in:pro-portal:${id}`, JSON.stringify(data));
      push('portal', data, 600);
      return true;
    } catch (e) {
      console.warn('SpecialistStore storage error', e);
      return false;
    }
  },

  // ── Plan Management ────────────────────────────────────────
  getPlans() {
    return this.getStore().plans;
  },

  savePlan(planData) {
    const store = this.getStore();
    const idx = store.plans.findIndex((p) => p.id === planData.id);
    if (idx !== -1) {
      store.plans[idx] = { ...store.plans[idx], ...planData };
    } else {
      const newPlan = {
        id: `plan-${Date.now()}`,
        applicantsCount: 0,
        enrolledCount: 0,
        active: true,
        ...planData,
      };
      store.plans.push(newPlan);
    }
    this.saveStore(store);
    return store.plans;
  },

  deletePlan(planId) {
    const store = this.getStore();
    store.plans = store.plans.filter((p) => p.id !== planId);
    this.saveStore(store);
    return store.plans;
  },

  // ── Applications Management ────────────────────────────────
  getApplications() {
    return this.getStore().applications;
  },

  updateApplicationStatus(appId, newStatus) {
    const store = this.getStore();
    const app = store.applications.find((a) => a.id === Number(appId));
    if (!app) return false;

    app.status = newStatus;

    // If accepted, add to active client roster and update plan enrollment count!
    if (newStatus === 'accepted') {
      const alreadyClient = store.clients.some((c) => c.name.toLowerCase() === app.name.toLowerCase());
      if (!alreadyClient) {
        store.clients.unshift({
          id: Date.now(),
          name: app.name,
          planName: app.planName,
          startDate: new Date().toISOString().split('T')[0],
          adherence: 100,
          progressMetric: 'Initial assessment completed',
          nextCheckIn: 'In 3 days',
          status: 'Active',
        });
      }

      // Update plan enrolled count & MRR
      const targetPlan = store.plans.find((p) => p.id === app.planId || p.name === app.planName);
      if (targetPlan) {
        targetPlan.enrolledCount = (targetPlan.enrolledCount || 0) + 1;
        store.financials.mrr += Number(targetPlan.price || 0);
        store.financials.availableBalance += Number(targetPlan.price || 0);
      }
    }

    this.saveStore(store);
    return store;
  },

  // ── Profile Management ─────────────────────────────────────
  getProfile() {
    return this.getStore().profile;
  },

  updateProfile(profileData) {
    const store = this.getStore();
    store.profile = { ...store.profile, ...profileData };
    if (!this.saveStore(store)) throw new Error('Could not save professional profile.');
    return store.profile;
  },

  // ── Financials ─────────────────────────────────────────────
  getFinancials() {
    return this.getStore().financials;
  },

  withdrawBalance(amount) {
    const store = this.getStore();
    const withdrawAmt = Number(amount) || store.financials.availableBalance;
    if (withdrawAmt <= 0 || withdrawAmt > store.financials.availableBalance) {
      return false;
    }
    store.financials.availableBalance -= withdrawAmt;
    this.saveStore(store);
    return store.financials.availableBalance;
  },

  // ── Clients ────────────────────────────────────────────────
  getClients() {
    return this.getStore().clients;
  },
};
