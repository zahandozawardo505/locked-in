/* ============================================================
   LOCKED-IN — Workouts Pages Logic (workouts.js)
   ============================================================
   Shared by three pages, picked by <body data-page="…">:
     • workouts.html         — up next, routines, exercise library,
                               workout history, personal records
     • workout-details.html  — one routine's plan   (?id=push-day)
     • workout-session.html  — live set logging     (?id=push-day)

   Demo data only. Finished sessions and the workout in progress
   are kept in localStorage so the three pages share them.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ── Demo data ────────────────────────────────────────────── */
  const UNIT = 'kg';

  const GOALS     = ['Strength', 'Muscle Gain', 'Fat Loss', 'Endurance'];
  const LEVELS    = ['Beginner', 'Intermediate', 'Advanced'];
  const MUSCLES   = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Full Body'];
  const EQUIPMENT = ['Barbell', 'Dumbbells', 'Cable', 'Machine', 'Kettlebell', 'Bodyweight'];

  const EXERCISES = [
    { id: 'bench-press',       name: 'Barbell Bench Press',    muscle: 'Chest',     equipment: 'Barbell',    goals: ['Strength', 'Muscle Gain'],              tip: 'Pin your shoulder blades back and drive through your feet.' },
    { id: 'incline-db-press',  name: 'Incline Dumbbell Press', muscle: 'Chest',     equipment: 'Dumbbells',  goals: ['Muscle Gain'],                          tip: 'Set the bench to about 30° and lower the dumbbells to upper-chest level.' },
    { id: 'push-up',           name: 'Push-Up',                muscle: 'Chest',     equipment: 'Bodyweight', goals: ['Muscle Gain', 'Endurance', 'Fat Loss'], tip: 'Keep a straight line from head to heels and touch the floor with your chest.' },
    { id: 'overhead-press',    name: 'Overhead Press',         muscle: 'Shoulders', equipment: 'Barbell',    goals: ['Strength', 'Muscle Gain'],              tip: 'Squeeze your glutes and press the bar in a straight line over mid-foot.' },
    { id: 'lateral-raise',     name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', equipment: 'Dumbbells',  goals: ['Muscle Gain'],                          tip: 'Lead with the elbows and stop at shoulder height.' },
    { id: 'face-pull',         name: 'Face Pull',              muscle: 'Shoulders', equipment: 'Cable',      goals: ['Muscle Gain', 'Endurance'],             tip: 'Pull the rope towards your eyes and rotate your hands outward.' },
    { id: 'deadlift',          name: 'Deadlift',               muscle: 'Back',      equipment: 'Barbell',    goals: ['Strength'],                             tip: 'Brace hard, keep the bar against your legs and push the floor away.' },
    { id: 'pull-up',           name: 'Pull-Up',                muscle: 'Back',      equipment: 'Bodyweight', goals: ['Strength', 'Muscle Gain'],              tip: 'Start from a dead hang and pull until your chin clears the bar.' },
    { id: 'barbell-row',       name: 'Barbell Row',            muscle: 'Back',      equipment: 'Barbell',    goals: ['Strength', 'Muscle Gain'],              tip: 'Hinge to about 45° and pull the bar to your lower ribs.' },
    { id: 'lat-pulldown',      name: 'Lat Pulldown',           muscle: 'Back',      equipment: 'Cable',      goals: ['Muscle Gain'],                          tip: 'Pull the bar to your upper chest while keeping your torso tall.' },
    { id: 'db-row',            name: 'One-Arm Dumbbell Row',   muscle: 'Back',      equipment: 'Dumbbells',  goals: ['Muscle Gain'],                          tip: 'Brace on the bench and row the dumbbell toward your hip.' },
    { id: 'db-curl',           name: 'Dumbbell Curl',          muscle: 'Arms',      equipment: 'Dumbbells',  goals: ['Muscle Gain'],                          tip: 'Keep your elbows pinned to your sides and avoid swinging.' },
    { id: 'triceps-pushdown',  name: 'Cable Triceps Pushdown', muscle: 'Arms',      equipment: 'Cable',      goals: ['Muscle Gain'],                          tip: 'Lock your elbows in place and fully straighten your arms at the bottom.' },
    { id: 'back-squat',        name: 'Back Squat',             muscle: 'Legs',      equipment: 'Barbell',    goals: ['Strength', 'Muscle Gain'],              tip: 'Sit down between your hips with knees tracking over your toes.' },
    { id: 'romanian-deadlift', name: 'Romanian Deadlift',      muscle: 'Legs',      equipment: 'Barbell',    goals: ['Muscle Gain'],                          tip: 'Push your hips back with soft knees until you feel the hamstrings stretch.' },
    { id: 'leg-press',         name: 'Leg Press',              muscle: 'Legs',      equipment: 'Machine',    goals: ['Muscle Gain'],                          tip: 'Lower until your knees reach about 90° without your lower back lifting.' },
    { id: 'walking-lunge',     name: 'Walking Lunge',          muscle: 'Legs',      equipment: 'Dumbbells',  goals: ['Muscle Gain', 'Fat Loss'],              tip: 'Take long steps and let the back knee lightly touch the floor.' },
    { id: 'goblet-squat',      name: 'Goblet Squat',           muscle: 'Legs',      equipment: 'Kettlebell', goals: ['Muscle Gain', 'Endurance'],             tip: 'Hold the bell at your chest and keep your elbows inside your knees.' },
    { id: 'calf-raise',        name: 'Standing Calf Raise',    muscle: 'Legs',      equipment: 'Machine',    goals: ['Muscle Gain', 'Endurance'],             tip: 'Pause for a second at the top and lower all the way down.' },
    { id: 'hanging-leg-raise', name: 'Hanging Leg Raise',      muscle: 'Core',      equipment: 'Bodyweight', goals: ['Strength', 'Endurance'],                tip: 'Curl your pelvis up instead of only lifting your legs.' },
    { id: 'cable-crunch',      name: 'Cable Crunch',           muscle: 'Core',      equipment: 'Cable',      goals: ['Muscle Gain'],                          tip: 'Crunch your ribs toward your hips while your hips stay still.' },
    { id: 'mountain-climber',  name: 'Mountain Climber',       muscle: 'Core',      equipment: 'Bodyweight', goals: ['Fat Loss', 'Endurance'],                tip: 'Drive your knees fast while keeping your hips level with your shoulders.' },
    { id: 'kettlebell-swing',  name: 'Kettlebell Swing',       muscle: 'Full Body', equipment: 'Kettlebell', goals: ['Fat Loss', 'Endurance'],                tip: 'Snap your hips forward. Your arms only guide the bell.' },
    { id: 'burpee',            name: 'Burpee',                 muscle: 'Full Body', equipment: 'Bodyweight', goals: ['Fat Loss', 'Endurance'],                tip: 'Chest to the floor, then jump with your arms overhead.' },
  ];

  // reps is the target shown to the user; weight is the starting weight in kg (0 = bodyweight).
  // photo is an Unsplash photo id (see photoUrl below).
  const ROUTINES = [
    {
      id: 'push-day', name: 'Push Day', goal: 'Muscle Gain', level: 'Intermediate', duration: 55,
      muscles: ['Chest', 'Shoulders', 'Arms'], photo: '1584466977773-e625c37cdd50',
      description: 'Chest, shoulders and triceps. A heavy press first, then pump work to finish.',
      exercises: [
        { ex: 'bench-press',      sets: 4, reps: '6-8',   rest: 120, weight: 60 },
        { ex: 'incline-db-press', sets: 3, reps: '8-10',  rest: 90,  weight: 22 },
        { ex: 'overhead-press',   sets: 3, reps: '8',     rest: 90,  weight: 40 },
        { ex: 'lateral-raise',    sets: 3, reps: '12-15', rest: 60,  weight: 8 },
        { ex: 'triceps-pushdown', sets: 3, reps: '10-12', rest: 60,  weight: 25 },
      ],
    },
    {
      id: 'pull-day', name: 'Pull Day', goal: 'Muscle Gain', level: 'Intermediate', duration: 50,
      muscles: ['Back', 'Shoulders', 'Arms'], photo: '1597452485669-2c7bb5fef90d',
      description: 'Vertical and horizontal pulls for a wider, thicker back, finished with biceps.',
      exercises: [
        { ex: 'pull-up',      sets: 4, reps: '6-8',   rest: 120, weight: 0 },
        { ex: 'barbell-row',  sets: 4, reps: '8',     rest: 90,  weight: 50 },
        { ex: 'lat-pulldown', sets: 3, reps: '10-12', rest: 75,  weight: 45 },
        { ex: 'face-pull',    sets: 3, reps: '15',    rest: 60,  weight: 15 },
        { ex: 'db-curl',      sets: 3, reps: '10-12', rest: 60,  weight: 12 },
      ],
    },
    {
      id: 'leg-day', name: 'Leg Day Strength', goal: 'Strength', level: 'Advanced', duration: 65,
      muscles: ['Legs', 'Core'], photo: '1517963879433-6ad2b056d712',
      description: 'Heavy squats and hinges for raw lower-body strength, plus direct core work.',
      exercises: [
        { ex: 'back-squat',        sets: 5, reps: '5',  rest: 180, weight: 90 },
        { ex: 'romanian-deadlift', sets: 4, reps: '8',  rest: 120, weight: 70 },
        { ex: 'leg-press',         sets: 3, reps: '10', rest: 90,  weight: 140 },
        { ex: 'calf-raise',        sets: 4, reps: '15', rest: 60,  weight: 60 },
        { ex: 'hanging-leg-raise', sets: 3, reps: '12', rest: 60,  weight: 0 },
      ],
    },
    {
      id: 'strength-5x5', name: 'Strength 5×5', goal: 'Strength', level: 'Intermediate', duration: 60,
      muscles: ['Legs', 'Chest', 'Back'], photo: '1605296867304-46d5465a13f1',
      description: 'Five sets of five on the big lifts. Add weight once every set feels clean.',
      exercises: [
        { ex: 'back-squat',  sets: 5, reps: '5', rest: 180, weight: 80 },
        { ex: 'bench-press', sets: 5, reps: '5', rest: 150, weight: 55 },
        { ex: 'barbell-row', sets: 5, reps: '5', rest: 120, weight: 50 },
        { ex: 'deadlift',    sets: 1, reps: '5', rest: 180, weight: 100 },
      ],
    },
    {
      id: 'upper-power', name: 'Upper Body Power', goal: 'Strength', level: 'Advanced', duration: 60,
      muscles: ['Chest', 'Back', 'Shoulders'], photo: '1532029837206-abbe2b7620e3',
      description: 'Low reps and long rests on heavy presses and pulls to build top-end strength.',
      exercises: [
        { ex: 'bench-press',    sets: 5, reps: '3', rest: 180, weight: 75 },
        { ex: 'pull-up',        sets: 4, reps: '5', rest: 150, weight: 0 },
        { ex: 'overhead-press', sets: 4, reps: '5', rest: 150, weight: 45 },
        { ex: 'barbell-row',    sets: 4, reps: '6', rest: 120, weight: 60 },
      ],
    },
    {
      id: 'full-body-starter', name: 'Full Body Starter', goal: 'Muscle Gain', level: 'Beginner', duration: 40,
      muscles: ['Legs', 'Chest', 'Back', 'Core'], photo: '1576678927484-cc907957088c',
      description: 'A gentle full-body session to learn the basic movement patterns safely.',
      exercises: [
        { ex: 'goblet-squat', sets: 3, reps: '10', rest: 75, weight: 16 },
        { ex: 'push-up',      sets: 3, reps: '10', rest: 60, weight: 0 },
        { ex: 'db-row',       sets: 3, reps: '10', rest: 60, weight: 16 },
        { ex: 'lat-pulldown', sets: 3, reps: '10', rest: 60, weight: 35 },
        { ex: 'cable-crunch', sets: 3, reps: '12', rest: 45, weight: 20 },
      ],
    },
    {
      id: 'fat-burn-circuit', name: 'Fat Burn Circuit', goal: 'Fat Loss', level: 'Beginner', duration: 30,
      muscles: ['Full Body', 'Legs', 'Core', 'Chest'], photo: '1598971639058-fab3c3109a00',
      description: 'Fast-paced moves with short rests to keep your heart rate high the whole time.',
      exercises: [
        { ex: 'kettlebell-swing', sets: 4, reps: '15', rest: 45, weight: 16 },
        { ex: 'burpee',           sets: 4, reps: '10', rest: 45, weight: 0 },
        { ex: 'walking-lunge',    sets: 3, reps: '12', rest: 45, weight: 8 },
        { ex: 'mountain-climber', sets: 3, reps: '20', rest: 30, weight: 0 },
        { ex: 'push-up',          sets: 3, reps: '12', rest: 30, weight: 0 },
      ],
    },
    {
      id: 'endurance-builder', name: 'Muscular Endurance', goal: 'Endurance', level: 'Intermediate', duration: 45,
      muscles: ['Legs', 'Shoulders', 'Core', 'Full Body'], photo: '1549060279-7e168fcee0c2',
      description: 'Higher reps with moderate loads to build stamina and work capacity.',
      exercises: [
        { ex: 'goblet-squat',      sets: 3, reps: '20', rest: 60, weight: 16 },
        { ex: 'face-pull',         sets: 3, reps: '20', rest: 45, weight: 12 },
        { ex: 'calf-raise',        sets: 3, reps: '25', rest: 45, weight: 40 },
        { ex: 'hanging-leg-raise', sets: 3, reps: '15', rest: 45, weight: 0 },
        { ex: 'kettlebell-swing',  sets: 3, reps: '20', rest: 60, weight: 12 },
      ],
    },
  ];

  // After a push / pull / legs session, suggest the next one in the split.
  const ROTATION = { 'push-day': 'pull-day', 'pull-day': 'leg-day', 'leg-day': 'push-day' };

  /* ── Storage ──────────────────────────────────────────────── */
  const STORAGE = {
    history: 'lockedin.workouts.history',   // finished sessions
    active:  'lockedin.workouts.active',    // the workout in progress
  };

  // localStorage can be blocked (private mode, strict settings); the demo still works for the visit.
  const store = {
    get(key) {
      try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not saved */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* nothing to remove */ }
    },
  };

  /* ── Helpers ──────────────────────────────────────────────── */
  const exerciseById = id => EXERCISES.find(e => e.id === id);
  const routineById  = id => ROUTINES.find(r => r.id === id);
  // Stored history can name an exercise that was later renamed or removed; show it by its id.
  const exInfo = id => exerciseById(id) || { id, name: String(id), muscle: 'Other', equipment: '', goals: [], tip: '' };
  const getParam     = name => new URLSearchParams(window.location.search).get(name);
  const notify       = (message, type = 'success') => { if (typeof showToast === 'function') showToast(message, type); };
  const confirmBox   = options => (typeof confirmAction === 'function'
    ? confirmAction(options)
    : Promise.resolve(window.confirm(options.message)));

  const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

  const photoUrl    = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
  const repsFloor   = reps => parseInt(reps, 10) || 0;                       // '6-8' → 6
  const roundWeight = w => (w >= 20 ? Math.round(w / 2.5) * 2.5 : Math.round(w));
  const fmtNumber   = n => Math.round(n).toLocaleString('en-US');
  const fmtKg       = w => String(+w.toFixed(2));
  const fmtWeight   = w => (w > 0 ? `${fmtKg(w)} ${UNIT}` : 'Bodyweight');
  const fmtSet      = s => (s.weight > 0 ? `${fmtKg(s.weight)} ${UNIT} × ${s.reps}` : `${s.reps} reps`);
  const setVolume   = sets => sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
  const sessionSets = s => s.exercises.flatMap(e => e.sets);
  const plural      = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const fmtDate     = iso => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const relTime     = iso => (typeof formatRelativeTime === 'function' ? formatRelativeTime(iso) : fmtDate(iso));

  function fmtClock(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  }

  const fmtMinutes = min => (min >= 100 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m` : `${min} min`);

  // Calendar dates. Days are keyed as "YYYY-MM-DD" because on a daylight-saving day
  // midnight may not exist, so two dates on the same day can differ in hours.
  function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  const startOfWeek = date => addDays(startOfDay(date), -((new Date(date).getDay() + 6) % 7));   // Monday
  const dayKey = date => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  // Whole calendar days between a date and today (counted on the calendar, not in 24 h blocks).
  const daysAgo = iso => {
    const [today, then] = [new Date(), new Date(iso)].map(d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    return Math.round((today - then) / 86400000);
  };
  function relDay(iso) {
    const n = daysAgo(iso);
    if (n <= 0) return 'today';
    if (n === 1) return 'yesterday';
    return n < 14 ? `${n} days ago` : fmtDate(iso);
  }

  // Three bars, filled up to the routine's level.
  const levelBars = level => `<span class="wk-level" data-level="${LEVELS.indexOf(level) + 1}" aria-hidden="true"><i></i><i></i><i></i></span>`;

  function emptyState(icon, title, text) {
    return `
      <div class="wk-empty">
        <i class="bi ${icon}" aria-hidden="true"></i>
        <h2 class="wk-empty-title">${title}</h2>
        <p>${text}</p>
      </div>`;
  }

  /* ── History & personal records ───────────────────────────── */

  // Two weeks of push / pull / legs so history and records have something to show.
  function seedHistory() {
    const plan = [
      ['push-day', 13, 0.9], ['pull-day', 12, 0.9], ['leg-day', 10, 0.9],
      ['push-day', 6, 0.95], ['pull-day', 5, 0.95], ['leg-day', 3, 1], ['push-day', 1, 1],
    ];
    return plan.map(([routineId, daysAgo, factor], i) => {
      const routine = routineById(routineId);
      const start = new Date();
      start.setDate(start.getDate() - daysAgo);
      start.setHours(18, 15, 0, 0);
      return {
        id: `demo-${i + 1}`,
        routineId,
        startedAt: start.toISOString(),
        durationMin: routine.duration - 5 + (i % 3) * 4,
        exercises: routine.exercises.map(item => ({
          ex: item.ex,
          sets: Array.from({ length: item.sets }, (_, n) => ({
            weight: factor === 1 ? item.weight : roundWeight(item.weight * factor),
            // Bodyweight moves progress in reps; older sessions miss a rep on the last set.
            reps: Math.max(1, repsFloor(item.reps)
              + (item.weight ? 0 : Math.round((factor - 0.9) * 20))
              - (factor < 1 && n === item.sets - 1 ? 1 : 0)),
          })),
        })),
      };
    });
  }

  // Stored data is checked on every load. Malformed entries (an old format, a string weight
  // from a server, manual edits) are repaired or dropped, so one bad entry can't break a page.
  const clampNum = (v, max, round) => {
    const n = round ? Math.round(Number(v)) : Number(v);
    return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
  };

  function cleanHistory(list) {
    return list.flatMap(s => {
      const started = s && typeof s === 'object' ? new Date(s.startedAt) : null;
      if (!started || Number.isNaN(started.getTime()) || !Array.isArray(s.exercises)) return [];
      const exercises = s.exercises.flatMap(e => {
        if (!e || typeof e.ex !== 'string' || !Array.isArray(e.sets)) return [];
        const sets = e.sets
          .filter(set => set && typeof set === 'object')
          .map(set => ({ weight: clampNum(set.weight, 999), reps: clampNum(set.reps, 999, true) }))
          .filter(set => set.reps >= 1);
        return sets.length ? [{ ex: e.ex, sets }] : [];
      });
      if (!exercises.length) return [];
      return [{
        id: String(s.id || ''),
        routineId: String(s.routineId || ''),
        startedAt: started.toISOString(),
        durationMin: Math.max(1, clampNum(s.durationMin, 24 * 60, true)),
        exercises,
      }];
    });
  }

  function loadRawHistory() {
    const saved = store.get(STORAGE.history);
    if (Array.isArray(saved)) return cleanHistory(saved);
    const seeded = seedHistory();
    store.set(STORAGE.history, seeded);
    return seeded;
  }

  // The workout in progress, or null when there is none or it can't be used.
  // Targets and rest times come from the routine itself, not from storage.
  function loadActive() {
    const a = store.get(STORAGE.active);
    const routine = a && typeof a === 'object' ? routineById(a.routineId) : null;
    const startedAt = routine ? Number(a.startedAt) : NaN;
    if (!routine || !Number.isFinite(startedAt) || !Array.isArray(a.exercises)) return null;
    const exercises = a.exercises.flatMap(e => {
      const item = e && routine.exercises.find(i => i.ex === e.ex);
      if (!item || !Array.isArray(e.sets)) return [];
      const sets = e.sets.filter(s => s && typeof s === 'object').map(s => {
        const reps = clampNum(s.reps, 999, true);
        return { weight: clampNum(s.weight, 999), reps, done: s.done === true && reps >= 1 };
      });
      return sets.length ? [{ ex: item.ex, targetSets: item.sets, target: item.reps, rest: item.rest, sets }] : [];
    });
    if (!exercises.length) return null;
    const lastEx = Number.isInteger(a.lastEx) && a.lastEx >= 0 && a.lastEx < exercises.length ? a.lastEx : 0;
    const r = a.rest;
    const rest = r && typeof r === 'object' && Number.isFinite(Number(r.endsAt)) && Number.isFinite(Number(r.total))
      ? { endsAt: Number(r.endsAt), total: Number(r.total), paused: r.paused === true, remaining: clampNum(r.remaining, 3600), next: String(r.next || '') }
      : null;
    const lastAt = Number(a.lastAt);
    return { routineId: routine.id, startedAt, lastAt: Number.isFinite(lastAt) && lastAt >= startedAt ? lastAt : undefined, lastEx, rest, exercises };
  }

  // Best results so far for one exercise: heaviest weight, and most reps at each weight.
  function mergeBest(best, sets) {
    const next = best
      ? { maxWeight: best.maxWeight, repsAt: { ...best.repsAt } }
      : { maxWeight: 0, repsAt: {} };
    sets.forEach(s => {
      next.maxWeight = Math.max(next.maxWeight, s.weight);
      next.repsAt[s.weight] = Math.max(next.repsAt[s.weight] || 0, s.reps);
    });
    return next;
  }

  // Flags at most one weight PR and one rep PR among one exercise's sets in one session.
  // Weight PR: heavier than ever before. Rep PR: more reps than ever at that same weight.
  // The first time an exercise is logged sets the baseline, so it has no PRs.
  function markPRs(sets, best) {
    sets.forEach(s => { delete s.pr; });
    if (!best) return;

    let top = -1;
    sets.forEach((s, i) => {
      if (s.weight <= best.maxWeight) return;
      if (top < 0 || s.weight > sets[top].weight || (s.weight === sets[top].weight && s.reps > sets[top].reps)) top = i;
    });
    if (top >= 0) sets[top].pr = { type: 'weight', prev: best.maxWeight };

    let repIndex = -1;
    let gain = 0;
    sets.forEach((s, i) => {
      const before = best.repsAt[s.weight];
      if (i === top || before === undefined) return;
      if (s.reps - before > gain) { gain = s.reps - before; repIndex = i; }
    });
    if (repIndex >= 0) sets[repIndex].pr = { type: 'reps', prev: best.repsAt[sets[repIndex].weight] };
  }

  // Copies the history (newest first) with PR flags worked out in date order.
  function loadHistory() {
    const bests = {};
    return loadRawHistory()
      .map(s => ({ ...s, exercises: s.exercises.map(e => ({ ...e, sets: e.sets.map(set => ({ ...set })) })) }))
      .sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt))
      .map(session => {
        session.exercises.forEach(entry => {
          markPRs(entry.sets, bests[entry.ex]);
          bests[entry.ex] = mergeBest(bests[entry.ex], entry.sets);
        });
        return session;
      })
      .reverse();
  }

  function bestsFrom(sessions) {
    const bests = {};
    sessions.forEach(s => s.exercises.forEach(e => { bests[e.ex] = mergeBest(bests[e.ex], e.sets); }));
    return bests;
  }

  // Per exercise: heaviest set, set with the most reps, and when the last PR happened.
  function collectRecords(sessions) {
    const records = {};
    [...sessions].reverse().forEach(session => session.exercises.forEach(entry => entry.sets.forEach(set => {
      const r = records[entry.ex] || (records[entry.ex] = { ex: entry.ex, heaviest: null, mostReps: null, lastPR: null });
      if (!r.heaviest || set.weight > r.heaviest.weight || (set.weight === r.heaviest.weight && set.reps > r.heaviest.reps)) {
        r.heaviest = { ...set, date: session.startedAt };
      }
      if (!r.mostReps || set.reps > r.mostReps.reps || (set.reps === r.mostReps.reps && set.weight > r.mostReps.weight)) {
        r.mostReps = { ...set, date: session.startedAt };
      }
      if (set.pr) r.lastPR = session.startedAt;
    })));
    return records;
  }

  const bestSet = record => (record.heaviest.weight > 0 ? record.heaviest : record.mostReps);

  function prInfo(set) {
    if (set.pr.type === 'weight') {
      return set.pr.prev > 0
        ? { title: 'Weight PR', delta: `+${fmtKg(set.weight - set.pr.prev)} ${UNIT}`, was: `was ${fmtWeight(set.pr.prev)}` }
        : { title: 'Weight PR', delta: 'First added weight', was: 'was bodyweight' };
    }
    const gain = set.reps - set.pr.prev;
    return { title: 'Rep PR', delta: `+${plural(gain, 'rep')}`, was: `was ${plural(set.pr.prev, 'rep')}` };
  }

  // The newest logged entry of an exercise within a routine (sessions are newest first),
  // so skipping an exercise once doesn't lose its last weight.
  function lastEntryFor(sessions, routineId, exId) {
    for (const s of sessions) {
      const entry = s.routineId === routineId && s.exercises.find(e => e.ex === exId);
      if (entry) return entry;
    }
    return null;
  }

  // Suggested weight: the heaviest set from that last entry; otherwise the routine's starting weight.
  function suggestedWeight(item, entry) {
    return entry
      ? { weight: Math.max(...entry.sets.map(s => s.weight)), fromLast: true }
      : { weight: item.weight, fromLast: false };
  }

  /* ── Search + chip filters (shared by routines and exercises) ─
     groups: [{ key, label, options, count(option), host?, single? }]
     Groups without a host render as chips inside the filter panel.  */
  function filterSet({ prefix, groups, onChange }) {
    const search = document.getElementById(`${prefix}-search`);
    const panel  = document.getElementById(`${prefix}-filter-groups`);
    const badge  = document.getElementById(`${prefix}-filter-count`);
    const clear  = document.getElementById(`${prefix}-clear`);
    const active = {};
    const hosts  = new Set([panel]);

    groups.forEach(g => {
      active[g.key] = new Set();
      const host = g.host || panel;
      hosts.add(host);
      if (g.host) {
        host.insertAdjacentHTML('beforeend', g.options.map(o => g.render(o)).join(''));
        return;
      }
      host.insertAdjacentHTML('beforeend', `
        <div class="wk-filter-group">
          <div class="wk-filter-label">${g.label}</div>
          <div class="wk-chips">
            ${g.options.map(o => `<button type="button" class="wk-chip" data-group="${g.key}" data-value="${o}" aria-pressed="false">${o}<span>${g.count(o)}</span></button>`).join('')}
          </div>
        </div>`);
    });

    const syncPressed = () => {
      hosts.forEach(host => host.querySelectorAll('[data-group]').forEach(btn => {
        const set = active[btn.dataset.group];
        btn.setAttribute('aria-pressed', String(btn.dataset.value ? set.has(btn.dataset.value) : set.size === 0));
      }));
    };

    const update = () => {
      const panelCount = groups.filter(g => !g.host).reduce((n, g) => n + active[g.key].size, 0);
      const filtered = groups.some(g => active[g.key].size);
      badge.textContent = panelCount;
      badge.hidden = !panelCount;
      clear.hidden = !filtered && !search.value.trim();
      syncPressed();
      onChange({ query: search.value.trim(), raw: search.value.trim(), filtered, ...active });
    };

    hosts.forEach(host => host.addEventListener('click', e => {
      const btn = e.target.closest('[data-group]');
      if (!btn) return;
      const group = groups.find(g => g.key === btn.dataset.group);
      const set = active[group.key];
      const value = btn.dataset.value;
      if (!value) set.clear();                                   // the "All" button
      else if (set.has(value)) set.delete(value);
      else { if (group.single) set.clear(); set.add(value); }
      update();
    }));
    search.addEventListener('input', update);
    clear.addEventListener('click', () => {
      search.value = '';
      Object.values(active).forEach(set => set.clear());
      update();
    });
    update();
  }

  // An empty Set means "no filter"; otherwise the item must match one of the chosen values.
  const allows = (set, ...values) => !set.size || values.some(v => set.has(v));

  // Search: every typed word must appear. "×" counts as "x" and hyphens are optional,
  // so "5x5", "pull up" and "pullup" all match.
  const normalize = s => String(s).toLowerCase().replace(/×/g, 'x').replace(/-/g, ' ');
  function matchesQuery(text, query) {
    const hay = normalize(text);
    const compact = hay.replace(/\s+/g, '');
    return normalize(query).split(/\s+/).filter(Boolean).every(w => hay.includes(w) || compact.includes(w));
  }

  function noMatches(f, what) {
    const text = f.raw && f.filtered ? `Nothing matches “${escapeHTML(f.raw)}” with these filters. Try clearing the filters.`
      : f.raw ? `Nothing found for “${escapeHTML(f.raw)}”. Try another word.`
      : 'Try a different combination of filters.';
    return emptyState('bi-search', `No ${what} match`, text);
  }

  /* ════════════════════════════════════════════════════════════
     PAGE: Workout library (workouts.html)
     ════════════════════════════════════════════════════════════ */
  function initLibrary() {
    const sessions = loadHistory();
    const records = collectRecords(sessions);

    renderWeek(sessions);
    renderFeature(sessions);

    document.getElementById('count-routines').textContent = ROUTINES.length;
    document.getElementById('count-exercises').textContent = EXERCISES.length;
    document.getElementById('count-history').textContent = sessions.length;
    document.getElementById('count-records').textContent = Object.keys(records).length;

    /* ── Routines ─────────────────────────────────────────── */
    function routineTile(r) {
      const totalSets = r.exercises.reduce((n, item) => n + item.sets, 0);
      return `
        <article class="wk-tile">
          <div class="wk-photo"><img src="${photoUrl(r.photo, 900, 560)}" alt="" loading="lazy"></div>
          <div class="wk-tile-body">
            <div class="wk-tile-tags"><span>${r.goal}</span><span>${levelBars(r.level)}${r.level}</span></div>
            <h3 class="wk-tile-title"><a href="workout-details.html?id=${r.id}">${r.name}</a></h3>
            <div class="wk-tile-muscles">${r.muscles.join(', ')}</div>
            <div class="wk-stats-line"><span>${fmtMinutes(r.duration)}</span><span>${plural(r.exercises.length, 'exercise')}</span><span>${totalSets} sets</span></div>
          </div>
          <a href="workout-session.html?id=${r.id}" class="wk-tile-start" aria-label="Start ${r.name}" title="Start workout"><i class="bi bi-play-fill"></i></a>
        </article>`;
    }

    const routineText = r => [r.name, r.description, r.goal, r.level, ...r.muscles,
      ...r.exercises.map(item => exerciseById(item.ex).name)].join(' ');

    filterSet({
      prefix: 'routine',
      groups: [
        { key: 'goal',   label: 'Goal',         options: GOALS,   count: o => ROUTINES.filter(r => r.goal === o).length },
        { key: 'muscle', label: 'Muscle group', options: MUSCLES, count: o => ROUTINES.filter(r => r.muscles.includes(o)).length },
        { key: 'level',  label: 'Level',        options: LEVELS,  count: o => ROUTINES.filter(r => r.level === o).length },
      ],
      onChange: f => {
        const list = ROUTINES.filter(r =>
          matchesQuery(routineText(r), f.query)
          && allows(f.goal, r.goal)
          && allows(f.muscle, ...r.muscles)
          && allows(f.level, r.level));
        document.getElementById('routine-results').textContent = `${plural(list.length, 'routine')}`;
        document.getElementById('routine-grid').innerHTML = list.length
          ? list.map(routineTile).join('')
          : noMatches(f, 'routines');
      },
    });

    /* ── Exercise library ─────────────────────────────────── */
    function exerciseRow(e) {
      const record = records[e.id];
      const usedIn = ROUTINES.filter(r => r.exercises.some(item => item.ex === e.id));
      return `
        <details class="wk-ex">
          <summary>
            <span class="wk-ex-main">
              <span class="wk-ex-name">${e.name}</span>
              <span class="wk-ex-sub">${e.muscle}<span>${e.equipment}</span></span>
            </span>
            ${record ? `<span class="wk-ex-best" title="Your best"><i class="bi bi-trophy-fill"></i>${fmtSet(bestSet(record))}</span>` : ''}
            <i class="bi bi-plus-lg wk-ex-toggle" aria-hidden="true"></i>
          </summary>
          <div class="wk-ex-body">
            <p class="wk-ex-tip">${e.tip}</p>
            <dl class="wk-ex-facts">
              <div><dt>Good for</dt><dd>${e.goals.join(', ')}</dd></div>
              <div><dt>Used in</dt><dd>${usedIn.length ? usedIn.map(r => `<a href="workout-details.html?id=${r.id}">${r.name}</a>`).join(', ') : 'No routine yet'}</dd></div>
            </dl>
          </div>
        </details>`;
    }

    filterSet({
      prefix: 'exercise',
      groups: [
        {
          key: 'muscle', single: true, host: document.getElementById('muscle-grid'),
          options: ['', ...MUSCLES],
          render: o => {
            const n = o ? EXERCISES.filter(e => e.muscle === o).length : EXERCISES.length;
            return `<button type="button" class="wk-muscle" data-group="muscle" data-value="${o}" aria-pressed="false">
                      <span class="wk-muscle-name">${o || 'All'}</span><span class="wk-muscle-count">${n}</span>
                    </button>`;
          },
        },
        { key: 'equipment', label: 'Equipment', options: EQUIPMENT, count: o => EXERCISES.filter(e => e.equipment === o).length },
        { key: 'goal',      label: 'Goal',      options: GOALS,     count: o => EXERCISES.filter(e => e.goals.includes(o)).length },
      ],
      onChange: f => {
        const list = EXERCISES.filter(e =>
          matchesQuery([e.name, e.muscle, e.equipment, ...e.goals].join(' '), f.query)
          && allows(f.muscle, e.muscle)
          && allows(f.equipment, e.equipment)
          && allows(f.goal, ...e.goals));
        document.getElementById('exercise-results').textContent = `${plural(list.length, 'exercise')}`;
        document.getElementById('exercise-list').innerHTML = list.length
          ? list.map(exerciseRow).join('')
          : noMatches(f, 'exercises');
      },
    });

    /* ── History ──────────────────────────────────────────── */
    function renderHistory() {
      const monthAgo = Date.now() - 30 * 86400000;
      const recent = sessions.filter(s => new Date(s.startedAt).getTime() >= monthAgo);
      const recentSets = recent.flatMap(sessionSets);
      const numbers = [
        [recent.length, 'Workouts'],
        [recentSets.length, 'Sets'],
        [fmtNumber(setVolume(recentSets)), `${UNIT} lifted`],
        [recentSets.filter(s => s.pr).length, 'PRs'],
      ];
      document.getElementById('history-numbers').innerHTML = numbers
        .map(([value, label]) => `<div class="wk-number"><strong>${value}</strong><span>${label}</span></div>`)
        .join('');

      // Four-week calendar, Monday first, shaded by each day's volume compared with the
      // busiest day on screen.
      const todayKey = dayKey(new Date());
      const first = addDays(startOfWeek(new Date()), -21);
      const byDay = {};
      sessions.forEach(s => {
        const key = dayKey(s.startedAt);
        (byDay[key] = byDay[key] || []).push(s);
      });
      const dayVolume = list => setVolume(list.flatMap(sessionSets));
      const days = Array.from({ length: 28 }, (_, i) => {
        const day = addDays(first, i);
        return { day, key: dayKey(day), list: byDay[dayKey(day)] || [] };
      });
      const maxVolume = Math.max(1, ...days.map(d => dayVolume(d.list)));
      const cells = days.map(({ day, key, list }) => {
        const level = list.length ? Math.max(1, Math.ceil((dayVolume(list) / maxVolume) * 4)) : 0;
        const names = list.map(s => (routineById(s.routineId) || { name: 'Workout' }).name).join(', ');
        return `<span class="wk-cal-day" data-level="${level}"${key > todayKey ? ' data-future' : ''}${key === todayKey ? ' data-today' : ''}
                  title="${fmtDate(day.toISOString())}${names ? `: ${names}` : ''}"></span>`;
      });
      const trainedDays = days.filter(d => d.list.length && d.key <= todayKey).length;
      const calendar = document.getElementById('history-calendar');
      calendar.setAttribute('role', 'img');
      calendar.setAttribute('aria-label', `Trained on ${plural(trainedDays, 'day')} in the last 4 weeks`);
      calendar.innerHTML = `
        ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span class="wk-cal-head" aria-hidden="true">${d}</span>`).join('')}
        ${cells.join('')}`;

      // Sessions grouped by week.
      const listEl = document.getElementById('history-list');
      if (!sessions.length) {
        listEl.innerHTML = emptyState('bi-journal', 'No workouts yet', 'Finish a session and it shows up here.');
        return;
      }
      const weekLabel = start => {
        const weeksAgo = Math.round(daysAgo(start) / 7);
        if (weeksAgo <= 0) return 'This week';
        if (weeksAgo === 1) return 'Last week';
        return `Week of ${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      };
      const groups = [];
      sessions.forEach((s, i) => {
        const week = startOfWeek(s.startedAt);
        const key = dayKey(week);
        if (!groups.length || groups[groups.length - 1].key !== key) groups.push({ key, week, items: [] });
        groups[groups.length - 1].items.push({ s, i });
      });

      listEl.innerHTML = groups.map(group => `
        <section class="wk-week-group">
          <h3 class="wk-week-label">${weekLabel(group.week)}</h3>
          ${group.items.map(({ s, i }) => {
            const routine = routineById(s.routineId);
            const sets = sessionSets(s);
            const prs = sets.filter(set => set.pr).length;
            const date = new Date(s.startedAt);
            const open = i === 0;
            return `
              <article class="wk-log-row">
                <button type="button" class="wk-log-head" data-bs-toggle="collapse" data-bs-target="#history-${i}" aria-expanded="${open}" aria-controls="history-${i}">
                  <span class="wk-log-date"><span>${date.toLocaleDateString('en-US', { weekday: 'short' })}</span><strong>${date.getDate()}</strong></span>
                  <span class="wk-log-main">
                    <span class="wk-log-name">${routine ? routine.name : 'Workout'}</span>
                    <span class="wk-log-meta">${fmtMinutes(s.durationMin)}, ${plural(sets.length, 'set')}</span>
                  </span>
                  ${prs ? `<span class="wk-pr-badge"><i class="bi bi-trophy-fill"></i>${prs}<span class="visually-hidden"> personal records</span></span>` : ''}
                  <span class="wk-log-volume"><strong>${fmtNumber(setVolume(sets))}</strong><span>${UNIT}</span></span>
                  <i class="bi bi-chevron-down wk-chevron" aria-hidden="true"></i>
                </button>
                <div class="collapse${open ? ' show' : ''}" id="history-${i}">
                  <div class="wk-log-detail">
                    ${s.exercises.map(e => `
                      <div class="wk-log-ex">
                        <div class="wk-log-ex-name">${escapeHTML(exInfo(e.ex).name)}</div>
                        <div class="wk-set-chips">
                          ${e.sets.map(set => (set.pr
                            ? `<span class="wk-set-chip is-pr" title="${prInfo(set).title}, ${prInfo(set).was}"><i class="bi bi-trophy-fill"></i>${fmtSet(set)}</span>`
                            : `<span class="wk-set-chip">${fmtSet(set)}</span>`)).join('')}
                        </div>
                      </div>`).join('')}
                  </div>
                </div>
              </article>`;
          }).join('')}
        </section>`).join('');
    }

    /* ── Personal records ─────────────────────────────────── */
    function renderRecords() {
      const events = sessions.flatMap(s => s.exercises.flatMap(e => e.sets
        .filter(set => set.pr)
        .map(set => ({ ex: e.ex, set, date: s.startedAt }))));

      document.getElementById('pr-recent').innerHTML = events.length
        ? events.slice(0, 8).map(ev => {
          const info = prInfo(ev.set);
          return `
            <article class="wk-pr-card">
              <div class="wk-pr-type"><i class="bi ${ev.set.pr.type === 'weight' ? 'bi-trophy-fill' : 'bi-arrow-up-right'}"></i>${info.title}</div>
              <div class="wk-pr-ex">${escapeHTML(exInfo(ev.ex).name)}</div>
              <div class="wk-pr-value">${ev.set.weight > 0 ? `${fmtKg(ev.set.weight)}<small>${UNIT} × ${ev.set.reps}</small>` : `${ev.set.reps}<small>reps</small>`}</div>
              <div class="wk-pr-foot"><span class="wk-pr-delta">${info.delta}</span><span>${relDay(ev.date)}</span></div>
            </article>`;
        }).join('')
        : emptyState('bi-stars', 'No records yet', 'Beat a previous weight or rep count and it shows up here.');

      const weekAgo = Date.now() - 7 * 86400000;
      const groups = MUSCLES
        .map(muscle => ({
          muscle,
          rows: Object.values(records)
            .filter(r => exInfo(r.ex).muscle === muscle)
            .sort((a, b) => exInfo(a.ex).name.localeCompare(exInfo(b.ex).name)),
        }))
        .filter(g => g.rows.length);

      document.getElementById('pr-grid').innerHTML = groups.length
        ? groups.map(g => `
          <section class="wk-best-group">
            <h3 class="wk-best-muscle">${g.muscle}</h3>
            ${g.rows.map(r => {
              const isNew = r.lastPR && new Date(r.lastPR).getTime() >= weekAgo;
              const top = bestSet(r);
              const sameSet = r.mostReps.weight === top.weight && r.mostReps.reps === top.reps;
              const extra = sameSet ? `Set ${relDay(top.date)}` : `Most reps ${fmtSet(r.mostReps)}`;
              return `
                <div class="wk-best-row">
                  <div class="wk-best-name">${escapeHTML(exInfo(r.ex).name)}${isNew ? '<span class="wk-new">New</span>' : ''}<small>${extra}</small></div>
                  <div class="wk-best-value">${top.weight > 0 ? `${fmtKg(top.weight)}<small>${UNIT} × ${top.reps}</small>` : `${top.reps}<small>reps</small>`}</div>
                </div>`;
            }).join('')}
          </section>`).join('')
        : emptyState('bi-trophy', 'No bests yet', 'Log your first workout to start tracking records.');
    }

    renderHistory();
    renderRecords();

    /* ── Tabs follow the URL hash (#history, #records…) ───── */
    const TABS = ['routines', 'exercises', 'history', 'records'];
    const showTabFromHash = () => {
      const name = window.location.hash.slice(1).toLowerCase();
      const button = TABS.includes(name) && document.getElementById(`${name}-tab`);
      if (button && window.bootstrap) bootstrap.Tab.getOrCreateInstance(button).show();
      else if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    };
    showTabFromHash();
    window.addEventListener('hashchange', showTabFromHash);
    TABS.forEach(name => {
      document.getElementById(`${name}-tab`).addEventListener('shown.bs.tab', () => {
        window.history.replaceState(null, '', `#${name}`);
      });
    });

    /* ── Reset demo data ──────────────────────────────────── */
    document.getElementById('reset-demo').addEventListener('click', async () => {
      const ok = await confirmBox({
        title: 'Reset demo data?',
        message: 'Your logged workouts and any workout in progress are replaced with the sample history.',
        confirmText: 'Reset',
      });
      if (!ok) return;
      store.remove(STORAGE.history);
      store.remove(STORAGE.active);
      window.location.reload();
    });
  }

  // This week's days, ticked when trained, plus the week's totals.
  function renderWeek(sessions) {
    const todayKey = dayKey(new Date());
    const monday = startOfWeek(new Date());
    const trained = new Set(sessions.map(s => dayKey(s.startedAt)));
    const thisWeek = sessions.filter(s => dayKey(s.startedAt) >= dayKey(monday));
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = addDays(monday, i);
      const done = trained.has(dayKey(d));
      const classes = ['wk-day'];
      if (done) classes.push('is-done');
      if (dayKey(d) === todayKey) classes.push('is-today');
      const name = d.toLocaleDateString('en-US', { weekday: 'long' });
      return `<span class="${classes.join(' ')}" role="img" aria-label="${name}: ${done ? 'trained' : 'no workout'}" title="${name}">${'MTWTFSS'[i]}</span>`;
    });
    document.getElementById('week-strip').innerHTML = `
      <div class="wk-week-days">${days.join('')}</div>
      <div class="wk-week-text">
        <strong>${plural(thisWeek.length, 'workout')} this week</strong>
        <span>${fmtNumber(setVolume(thisWeek.flatMap(sessionSets)))} ${UNIT} lifted</span>
      </div>`;
  }

  // The big banner: the workout in progress, or the next one in your split.
  function renderFeature(sessions) {
    const el = document.getElementById('feature');
    const active = loadActive();
    const activeRoutine = active && routineById(active.routineId);
    el.setAttribute('aria-label', activeRoutine ? 'Workout in progress' : 'Your next workout');

    const banner = (routine, label, meta, actions) => `
      <div class="wk-photo"><img src="${photoUrl(routine.photo, 1600, 760)}" alt=""></div>
      <div class="wk-feature-body">
        <div class="wk-feature-label">${label}</div>
        <h2 class="wk-feature-title">${routine.name}</h2>
        <p class="wk-feature-meta">${meta}</p>
        <div class="wk-feature-actions">${actions}</div>
      </div>`;

    if (activeRoutine) {
      const sets = active.exercises.flatMap(e => e.sets);
      const done = sets.filter(s => s.done).length;
      el.innerHTML = banner(
        activeRoutine,
        '<i class="bi bi-record-circle"></i>In progress',
        `${done} of ${sets.length} sets done, started ${relTime(new Date(active.startedAt).toISOString())}`,
        `<a class="wk-btn wk-btn-primary" href="workout-session.html?id=${activeRoutine.id}"><i class="bi bi-play-fill"></i>Resume</a>
         <button type="button" class="wk-btn wk-btn-ghost" id="feature-discard">Discard</button>`,
      );
      document.getElementById('feature-discard').addEventListener('click', async () => {
        const ok = await confirmBox({
          title: 'Discard workout?',
          message: `Your logged sets for ${activeRoutine.name} will be lost.`,
          confirmText: 'Discard',
        });
        if (!ok) return;
        store.remove(STORAGE.active);
        renderFeature(sessions);
        notify('Workout discarded.', 'info');
      });
      return;
    }

    // Next in the push / pull / legs split; after any other routine the split starts again.
    const last = sessions[0];
    const next = last ? routineById(ROTATION[last.routineId] || 'push-day') : routineById('full-body-starter');
    const lastOfNext = sessions.find(s => s.routineId === next.id);
    el.innerHTML = banner(
      next,
      'Up next',
      lastOfNext
        ? `${fmtMinutes(next.duration)}, ${plural(next.exercises.length, 'exercise')}. Last done ${relDay(lastOfNext.startedAt)}.`
        : `${fmtMinutes(next.duration)}, ${plural(next.exercises.length, 'exercise')}. ${next.description}`,
      `<a class="wk-btn wk-btn-primary" href="workout-session.html?id=${next.id}"><i class="bi bi-play-fill"></i>Start workout</a>
       <a class="wk-btn wk-btn-ghost" href="workout-details.html?id=${next.id}">View details</a>`,
    );
  }

  /* ════════════════════════════════════════════════════════════
     PAGE: Workout details (workout-details.html?id=…)
     ════════════════════════════════════════════════════════════ */
  function initDetails() {
    const root = document.getElementById('detail-root');
    const routine = routineById(getParam('id'));
    if (!routine) {
      root.innerHTML = `${emptyState('bi-question-circle', 'Workout not found', 'This routine does not exist or the link is broken.')}
        <div class="text-center"><a class="wk-btn wk-btn-primary" href="workouts.html">Browse exercises</a></div>`;
      return;
    }
    document.title = `${routine.name} | Locked-In Fitness`;

    const sessions = loadHistory();
    const records = collectRecords(sessions);
    const last = sessions.find(s => s.routineId === routine.id);
    const active = loadActive();
    const resuming = Boolean(active && active.routineId === routine.id);
    const startHref = `workout-session.html?id=${routine.id}`;
    const startLabel = `<i class="bi bi-play-fill"></i>${resuming ? 'Resume workout' : 'Start workout'}`;
    const totalSets = routine.exercises.reduce((n, item) => n + item.sets, 0);

    const posterItem = (item, index) => {
      const ex = exerciseById(item.ex);
      const suggestion = suggestedWeight(item, lastEntryFor(sessions, routine.id, item.ex));
      return `
        <li class="wk-poster-item">
          <div class="wk-poster-top">
            <span class="wk-poster-index">${index + 1}</span>
            <span class="wk-poster-scheme">${item.sets}<small>×</small>${item.reps}</span>
          </div>
          <h3 class="wk-poster-name">${ex.name}</h3>
          <div class="wk-poster-sub">${ex.muscle}<span>${ex.equipment}</span></div>
          <dl class="wk-poster-specs">
            <div><dt>Rest</dt><dd>${fmtClock(item.rest)}</dd></div>
            <div><dt>${suggestion.fromLast ? 'Last time' : 'Start with'}</dt><dd>${suggestion.weight > 0 ? `${fmtKg(suggestion.weight)} ${UNIT}` : 'Bodyweight'}</dd></div>
          </dl>
          <p class="wk-poster-tip">${ex.tip}</p>
        </li>`;
    };

    const lastBlock = last
      ? (() => {
        const sets = sessionSets(last);
        const prs = sets.filter(s => s.pr).length;
        return `
          <div class="wk-aside-numbers">
            <div class="wk-number"><strong>${last.durationMin}</strong><span>min</span></div>
            <div class="wk-number"><strong>${sets.length}</strong><span>sets</span></div>
            <div class="wk-number"><strong>${fmtNumber(setVolume(sets))}</strong><span>${UNIT}</span></div>
          </div>
          <p class="wk-aside-note">${fmtDate(last.startedAt)}${prs ? `, with <strong class="text-warning">${plural(prs, 'PR')}</strong>` : ''}.
            <a href="workouts.html#history">Full history</a></p>`;
      })()
      : '<p class="wk-aside-note">Not done yet. Your first session sets the baseline for your records.</p>';

    const bestRows = routine.exercises
      .filter(item => records[item.ex])
      .map(item => {
        const top = bestSet(records[item.ex]);
        return `<div class="wk-aside-row"><span>${exerciseById(item.ex).name}</span><strong>${fmtSet(top)}</strong></div>`;
      })
      .join('');

    root.innerHTML = `
      <section class="wk-banner">
        <div class="wk-photo"><img src="${photoUrl(routine.photo, 1600, 800)}" alt=""></div>
        <div class="wk-banner-body">
          <div class="wk-tile-tags"><span>${routine.goal}</span><span>${levelBars(routine.level)}${routine.level}</span></div>
          <h1 class="wk-banner-title">${routine.name}</h1>
          <p class="wk-banner-desc">${routine.description}</p>
          <div class="wk-stats-line wk-banner-muscles">${routine.muscles.map(m => `<span>${m}</span>`).join('')}</div>
          <div class="wk-banner-foot">
            <div class="wk-banner-stats">
              <div class="wk-number"><strong>${routine.duration}</strong><span>min</span></div>
              <div class="wk-number"><strong>${routine.exercises.length}</strong><span>exercises</span></div>
              <div class="wk-number"><strong>${totalSets}</strong><span>sets</span></div>
            </div>
            <a href="${startHref}" class="wk-btn wk-btn-primary wk-btn-lg d-none d-lg-inline-flex">${startLabel}</a>
          </div>
        </div>
      </section>

      <div class="wk-detail-grid">
        <section>
          <h2 class="wk-h2">The workout</h2>
          <ol class="wk-poster">${routine.exercises.map(posterItem).join('')}</ol>
        </section>
        <aside class="wk-aside">
          <div class="wk-aside-block">
            <h2 class="wk-h3">Last time</h2>
            ${lastBlock}
          </div>
          ${bestRows ? `
          <div class="wk-aside-block">
            <h2 class="wk-h3">Your bests</h2>
            ${bestRows}
          </div>` : ''}
        </aside>
      </div>`;

    const cta = document.getElementById('detail-cta');
    cta.innerHTML = `<a href="${startHref}" class="wk-btn wk-btn-primary wk-btn-lg">${startLabel}</a>`;
    cta.hidden = false;
    document.body.classList.add('wk-has-cta');
  }

  /* ════════════════════════════════════════════════════════════
     PAGE: Active workout session (workout-session.html?id=…)
     ════════════════════════════════════════════════════════════ */
  function initSession() {
    const routine = routineById(getParam('id'));
    if (!routine) {
      document.getElementById('session-summary').hidden = true;
      document.getElementById('session-discard-wrap').hidden = true;
      document.getElementById('session-finish').hidden = true;
      document.getElementById('session-exercises').innerHTML = `${emptyState('bi-question-circle', 'Workout not found', 'Pick a routine to start a session.')}
        <div class="text-center"><a class="wk-btn wk-btn-primary" href="workouts.html">Browse exercises</a></div>`;
      document.getElementById('session-leave').addEventListener('click', () => { window.location.href = 'workouts.html'; });
      return;
    }

    // Only one workout can be in progress at a time.
    const stored = loadActive();
    const storedRoutine = stored && routineById(stored.routineId);
    if (storedRoutine && storedRoutine.id !== routine.id) {
      confirmBox({
        title: 'Unfinished workout',
        message: `${storedRoutine.name} is still in progress. Discard it and start ${routine.name}?`,
        confirmText: 'Discard it',
        cancelText: 'Go back to it',
      }).then(ok => {
        if (!ok) { window.location.replace(`workout-session.html?id=${storedRoutine.id}`); return; }
        store.remove(STORAGE.active);
        runSession(routine, null);
      });
      return;
    }
    runSession(routine, storedRoutine ? stored : null);
  }

  function runSession(routine, saved) {
    const sessions = loadHistory();
    const bests = bestsFrom(sessions);
    const lastEntry = exId => lastEntryFor(sessions, routine.id, exId);

    // lastEx: exercise of the most recently completed set, where "next set" starts looking.
    // lastAt: when that set was completed; the workout's duration ends there.
    const state = saved || {
      routineId: routine.id,
      startedAt: Date.now(),
      lastEx: 0,
      rest: null,
      exercises: routine.exercises.map(item => {
        const { weight } = suggestedWeight(item, lastEntry(item.ex));
        return {
          ex: item.ex,
          targetSets: item.sets,
          target: item.reps,
          rest: item.rest,
          sets: Array.from({ length: item.sets }, () => ({ weight, reps: repsFloor(item.reps), done: false })),
        };
      }),
    };
    // Nothing is stored until the first set is logged, so opening this page and leaving
    // doesn't leave a workout "in progress". After Save nothing is stored again.
    let persisted = Boolean(saved);
    let finished = false;
    const save = () => {
      if (finished) return;
      if (!persisted && !state.exercises.some(e => e.sets.some(s => s.done))) return;
      persisted = true;
      store.set(STORAGE.active, state);
    };

    const listEl     = document.getElementById('session-exercises');
    const clockEl    = document.getElementById('session-clock');
    const progressEl = document.getElementById('session-progress');
    const sum = {
      sets:   document.getElementById('sum-sets'),
      reps:   document.getElementById('sum-reps'),
      volume: document.getElementById('sum-volume'),
      prs:    document.getElementById('sum-prs'),
      prTile: document.getElementById('sum-prs-tile'),
    };

    document.title = `${routine.name} | Workout | Locked-In Fitness`;
    document.getElementById('session-name').textContent = routine.name;

    /* ── Rendering ────────────────────────────────────────── */
    const previousSet = (exIndex, setIndex) => {
      const entry = lastEntry(state.exercises[exIndex].ex);
      return entry ? entry.sets[setIndex] || null : null;
    };

    function setRowHTML(exIndex, set, setIndex) {
      const prev = previousSet(exIndex, setIndex);
      const isBodyweight = exerciseById(state.exercises[exIndex].ex).equipment === 'Bodyweight';
      const n = setIndex + 1;
      const prevButton = prev
        ? `<button type="button" class="wk-set-prev" data-weight="${prev.weight}" data-reps="${prev.reps}" aria-label="Copy last time: ${fmtSet(prev)}" title="Tap to copy">${prev.weight > 0 ? `${fmtKg(prev.weight)}×${prev.reps}` : `BW×${prev.reps}`}</button>`
        : '<span class="wk-set-prev is-empty">-</span>';
      return `
        <div class="wk-set-row" data-ex="${exIndex}" data-set="${setIndex}">
          <span class="wk-set-num">${n}</span>
          ${prevButton}
          <input class="wk-set-input" data-field="weight" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next"
                 value="${set.weight || ''}" placeholder="${isBodyweight ? 'BW' : '0'}" aria-label="Set ${n} weight in ${UNIT}">
          <input class="wk-set-input" data-field="reps" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done"
                 value="${set.reps || ''}" placeholder="0" aria-label="Set ${n} reps">
          <button type="button" class="wk-set-check" aria-pressed="false" aria-label="Set ${n} done"><i class="bi bi-check-lg"></i></button>
        </div>`;
    }

    function exerciseBlockHTML(entry, exIndex) {
      const ex = exerciseById(entry.ex);
      return `
        <section class="wk-lift" data-ex-card="${exIndex}">
          <header class="wk-lift-head">
            <div class="wk-lift-title">
              <h2>${ex.name}</h2>
              <div class="wk-lift-sub">${entry.targetSets} × ${entry.target} reps<span>Rest ${fmtClock(entry.rest)}</span></div>
            </div>
            <span class="wk-lift-count" data-count></span>
          </header>
          <div class="wk-set-table">
            <div class="wk-set-row wk-set-header" aria-hidden="true">
              <span>Set</span><span>Last</span><span>${UNIT}</span><span>Reps</span><span></span>
            </div>
            ${entry.sets.map((set, i) => setRowHTML(exIndex, set, i)).join('')}
          </div>
          <button type="button" class="wk-add-set" data-add-set="${exIndex}"><i class="bi bi-plus-lg"></i>Add set</button>
        </section>`;
    }

    // Personal records among the sets marked done so far, keyed "exercise:set".
    function sessionPRs() {
      const flags = {};
      state.exercises.forEach((entry, exIndex) => {
        const done = entry.sets.map((s, i) => ({ weight: s.weight, reps: s.reps, i, done: s.done })).filter(s => s.done && s.reps >= 1);
        markPRs(done, bests[entry.ex]);
        done.forEach(s => { if (s.pr) flags[`${exIndex}:${s.i}`] = s.pr; });
      });
      return flags;
    }

    // Updates row states, counters and totals without touching the inputs.
    function refresh() {
      const flags = sessionPRs();
      const current = nextOpenSet(state.lastEx);
      let doneSets = 0;
      let totalSets = 0;
      let reps = 0;
      let volume = 0;

      state.exercises.forEach((entry, exIndex) => {
        const card = listEl.querySelector(`[data-ex-card="${exIndex}"]`);
        let exDone = 0;
        entry.sets.forEach((set, setIndex) => {
          totalSets += 1;
          if (set.done) {
            exDone += 1;
            reps += set.reps;
            volume += set.weight * set.reps;
          }
          const row = card.querySelector(`.wk-set-row[data-set="${setIndex}"]`);
          const pr = flags[`${exIndex}:${setIndex}`];
          row.classList.toggle('is-done', set.done);
          row.classList.toggle('is-pr', Boolean(pr));
          row.classList.toggle('is-current', Boolean(current && current.exIndex === exIndex && current.setIndex === setIndex));
          row.querySelector('.wk-set-check').setAttribute('aria-pressed', String(set.done));
          const num = row.querySelector('.wk-set-num');
          num.innerHTML = pr ? '<i class="bi bi-trophy-fill"></i>' : String(setIndex + 1);
          num.title = pr ? prInfo({ ...set, pr }).title : '';
        });
        doneSets += exDone;
        card.querySelector('[data-count]').textContent = `${exDone}/${entry.sets.length}`;
        card.classList.toggle('is-complete', exDone === entry.sets.length);
      });

      const prCount = Object.keys(flags).length;
      sum.sets.textContent = `${doneSets}/${totalSets}`;
      sum.reps.textContent = fmtNumber(reps);
      sum.volume.textContent = fmtNumber(volume);
      sum.prs.textContent = prCount;
      sum.prTile.classList.toggle('is-pr', prCount > 0);

      const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
      progressEl.style.width = `${pct}%`;
      progressEl.parentElement.setAttribute('aria-valuenow', pct);
      return flags;
    }

    // The next unfinished set: rest of this exercise first, then the exercises after it.
    function nextOpenSet(fromEx) {
      const count = state.exercises.length;
      for (let step = 0; step < count; step += 1) {
        const exIndex = (fromEx + step) % count;
        const setIndex = state.exercises[exIndex].sets.findIndex(s => !s.done);
        if (setIndex >= 0) return { exIndex, setIndex };
      }
      return null;
    }

    listEl.innerHTML = state.exercises.map(exerciseBlockHTML).join('');
    refresh();

    /* ── Set logging ──────────────────────────────────────── */
    const parseField = (field, raw) => {
      const n = parseFloat(String(raw).replace(',', '.'));
      if (!Number.isFinite(n) || n < 0) return 0;
      return field === 'reps' ? Math.min(Math.round(n), 999) : Math.min(Math.round(n * 100) / 100, 999);
    };
    const rowState = row => state.exercises[+row.dataset.ex].sets[+row.dataset.set];

    function toggleSet(row) {
      const exIndex = +row.dataset.ex;
      const setIndex = +row.dataset.set;
      const set = rowState(row);
      if (!set.done && set.reps < 1) {
        notify('Enter how many reps you did first.', 'warning');
        row.querySelector('[data-field="reps"]').focus();
        return;
      }
      set.done = !set.done;
      if (set.done) {
        state.lastEx = exIndex;
        state.lastAt = Date.now();
      }
      save();
      const flags = refresh();
      if (!set.done) {
        rest.setNext(nextLabel());
        return;
      }

      const pr = flags[`${exIndex}:${setIndex}`];
      if (pr) notify(`New ${prInfo({ ...set, pr }).title}: ${exerciseById(state.exercises[exIndex].ex).name}, ${fmtSet(set)}`, 'warning');

      if (!nextOpenSet(state.lastEx)) {
        rest.stop();
        notify('All sets done. Tap Finish to save your workout.', 'success');
        return;
      }
      rest.start(state.exercises[exIndex].rest, nextLabel());
    }

    // "Next: set 2 of Incline Dumbbell Press": the set number first so a cut-off
    // line still shows it.
    function nextLabel() {
      const next = nextOpenSet(state.lastEx);
      return next ? `Next: set ${next.setIndex + 1} of ${exerciseById(state.exercises[next.exIndex].ex).name}` : '';
    }

    function copyPrevious(button) {
      const row = button.closest('.wk-set-row');
      const set = rowState(row);
      set.weight = parseField('weight', button.dataset.weight);
      set.reps = parseField('reps', button.dataset.reps);
      row.querySelector('[data-field="weight"]').value = set.weight || '';
      row.querySelector('[data-field="reps"]').value = set.reps || '';
      save();
      refresh();
    }

    function addSet(exIndex) {
      const entry = state.exercises[exIndex];
      const last = entry.sets[entry.sets.length - 1];
      entry.sets.push({ weight: last ? last.weight : 0, reps: last ? last.reps : repsFloor(entry.target), done: false });
      save();
      const table = listEl.querySelector(`[data-ex-card="${exIndex}"] .wk-set-table`);
      table.insertAdjacentHTML('beforeend', setRowHTML(exIndex, entry.sets[entry.sets.length - 1], entry.sets.length - 1));
      refresh();
    }

    listEl.addEventListener('click', e => {
      const check = e.target.closest('.wk-set-check');
      const prev = e.target.closest('button.wk-set-prev');
      const add = e.target.closest('[data-add-set]');
      if (check) toggleSet(check.closest('.wk-set-row'));
      else if (prev) copyPrevious(prev);
      else if (add) addSet(+add.dataset.addSet);
    });

    listEl.addEventListener('input', e => {
      if (!e.target.matches('.wk-set-input')) return;
      const field = e.target.dataset.field;
      const set = rowState(e.target.closest('.wk-set-row'));
      set[field] = parseField(field, e.target.value);
      save();
      refresh();
    });

    // A done set can't keep 0 reps: once its reps field is left empty or at 0, it is unticked.
    listEl.addEventListener('change', e => {
      if (!e.target.matches('.wk-set-input[data-field="reps"]')) return;
      const row = e.target.closest('.wk-set-row');
      const set = rowState(row);
      if (!set.done || set.reps >= 1) return;
      set.done = false;
      save();
      refresh();
      rest.setNext(nextLabel());
      notify(`Set ${+row.dataset.set + 1} unticked: enter the reps you did to complete it.`, 'info');
    });

    // Select the whole value on focus so one tap + typing replaces it.
    listEl.addEventListener('focusin', e => {
      if (e.target.matches('.wk-set-input')) e.target.select();
    });

    // Show the cleaned-up number once the field is left (e.g. "62,5" → "62.5").
    listEl.addEventListener('focusout', e => {
      if (!e.target.matches('.wk-set-input')) return;
      const value = rowState(e.target.closest('.wk-set-row'))[e.target.dataset.field];
      e.target.value = value || '';
    });

    // Enter in the weight field jumps to reps; Enter in reps closes the keyboard.
    listEl.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.matches('.wk-set-input')) return;
      e.preventDefault();
      if (e.target.dataset.field === 'weight') e.target.closest('.wk-set-row').querySelector('[data-field="reps"]').focus();
      else e.target.blur();
    });

    /* ── Rest timer ───────────────────────────────────────── */
    const rest = (() => {
      const bar = document.getElementById('rest-bar');
      const timeEl = document.getElementById('rest-time');
      const nextEl = document.getElementById('rest-next');
      const trackEl = document.getElementById('rest-progress');
      const pauseBtn = document.getElementById('rest-pause');
      let endsAt = 0;
      let total = 0;
      let remaining = 0;
      let paused = false;
      let timer = null;

      const left = () => (paused ? remaining : Math.max(0, (endsAt - Date.now()) / 1000));

      // The timer is stored with the workout, so a reload (phones often reload a background
      // tab) brings it back.
      const persist = running => {
        state.rest = running ? { endsAt, total, paused, remaining, next: nextEl.textContent } : null;
        save();
      };

      function showPauseState() {
        pauseBtn.innerHTML = `<i class="bi ${paused ? 'bi-play-fill' : 'bi-pause-fill'}"></i>`;
        pauseBtn.setAttribute('aria-label', paused ? 'Resume rest timer' : 'Pause rest timer');
        bar.classList.toggle('is-paused', paused);
      }

      function tick() {
        const seconds = left();
        timeEl.textContent = fmtClock(Math.ceil(seconds));
        trackEl.style.width = `${total ? Math.min(100, (seconds / total) * 100) : 0}%`;
        if (!paused && seconds <= 0) {
          stop();
          notify('Rest over. Time for your next set.', 'info');
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
        }
      }

      function show(nextText) {
        nextEl.textContent = nextText;
        bar.hidden = false;
        document.body.classList.add('wk-resting');
        showPauseState();
        clearInterval(timer);
        timer = setInterval(tick, 250);
        tick();
      }

      function start(seconds, nextText) {
        total = seconds;
        endsAt = Date.now() + seconds * 1000;
        paused = false;
        remaining = 0;
        show(nextText);
        persist(true);
      }

      function stop() {
        clearInterval(timer);
        bar.hidden = true;
        document.body.classList.remove('wk-resting');
        if (state.rest) persist(false);
      }

      function adjust(delta) {
        if (paused) remaining = Math.max(0, remaining + delta);
        else endsAt += delta * 1000;
        total = Math.max(total, left());
        persist(true);
        tick();
      }

      function togglePause() {
        if (paused) {
          endsAt = Date.now() + remaining * 1000;
          paused = false;
        } else {
          remaining = left();
          paused = true;
        }
        showPauseState();
        persist(true);
        tick();
      }

      // Keeps the "Next" line right after a set is unticked mid-rest.
      function setNext(text) {
        if (bar.hidden) return;
        nextEl.textContent = text;
        persist(true);
      }

      // A rest that was running (or paused) before a reload carries on.
      function restore(saved) {
        if (!saved || (!saved.paused && saved.endsAt <= Date.now())) return;
        ({ endsAt, total, paused, remaining } = saved);
        show(saved.next);
      }

      bar.querySelectorAll('[data-rest-adjust]').forEach(btn => {
        btn.addEventListener('click', () => adjust(Number(btn.dataset.restAdjust)));
      });
      pauseBtn.addEventListener('click', togglePause);
      document.getElementById('rest-skip').addEventListener('click', stop);

      return { start, stop, setNext, restore };
    })();
    rest.restore(state.rest);

    /* ── Workout clock ────────────────────────────────────── */
    const elapsedSeconds = () => (Date.now() - state.startedAt) / 1000;
    const clockTimer = setInterval(() => { clockEl.textContent = fmtClock(elapsedSeconds()); }, 1000);
    clockEl.textContent = fmtClock(elapsedSeconds());

    // Keep the phone screen on during the workout where the browser allows it; released after Save.
    let wakeLock = null;
    const keepAwake = () => {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') {
        navigator.wakeLock.request('screen').then(lock => { wakeLock = lock; }).catch(() => { /* not allowed, the screen may dim */ });
      }
    };
    keepAwake();
    document.addEventListener('visibilitychange', keepAwake);

    /* ── Leave / discard ──────────────────────────────────── */
    const detailsUrl = `workout-details.html?id=${routine.id}`;
    document.getElementById('session-leave').addEventListener('click', () => { window.location.href = detailsUrl; });
    document.getElementById('session-discard').addEventListener('click', async () => {
      const ok = await confirmBox({
        title: 'Discard workout?',
        message: 'Every set you logged in this session will be lost.',
        confirmText: 'Discard',
      });
      if (!ok) return;
      store.remove(STORAGE.active);
      window.location.href = detailsUrl;
    });

    /* ── Finish + summary ─────────────────────────────────── */
    const modalEl = document.getElementById('finishModal');
    const modal = window.bootstrap ? bootstrap.Modal.getOrCreateInstance(modalEl) : null;
    const finishBody = document.getElementById('finish-body');
    let endedAt = 0;

    const doneOf = sets => sets.filter(s => s.done && s.reps >= 1);

    function summaryHTML() {
      const flags = sessionPRs();
      const doneSets = state.exercises.flatMap(e => doneOf(e.sets));
      const totalSets = state.exercises.reduce((n, e) => n + e.sets.length, 0);
      const minutes = Math.max(1, Math.round((endedAt - state.startedAt) / 60000));

      const prItems = Object.entries(flags).map(([key, pr]) => {
        const [exIndex, setIndex] = key.split(':').map(Number);
        const entry = state.exercises[exIndex];
        const set = entry.sets[setIndex];
        const info = prInfo({ ...set, pr });
        return `<li><i class="bi bi-trophy-fill"></i><span><strong>${exerciseById(entry.ex).name}</strong>${fmtSet(set)}</span><em>${info.delta}</em></li>`;
      }).join('');

      const exerciseItems = state.exercises.map(entry => {
        const done = doneOf(entry.sets);
        const name = exerciseById(entry.ex).name;
        if (!done.length) return `<li class="is-skipped"><span>${name}</span><strong>Skipped</strong></li>`;
        const top = done.reduce((a, b) => (b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps) ? b : a));
        return `<li><span>${name}</span><strong>${plural(done.length, 'set')}, best ${fmtSet(top)}</strong></li>`;
      }).join('');

      return `
        <div class="wk-summary-hero">
          <div class="wk-summary-icon"><i class="bi bi-lightning-charge-fill"></i></div>
          <h3>Workout complete</h3>
          <p>${routine.name}, ${fmtMinutes(minutes)}</p>
        </div>
        <div class="wk-summary-grid">
          <div class="wk-number"><strong>${doneSets.length}/${totalSets}</strong><span>Sets</span></div>
          <div class="wk-number"><strong>${fmtNumber(doneSets.reduce((n, s) => n + s.reps, 0))}</strong><span>Reps</span></div>
          <div class="wk-number"><strong>${fmtNumber(setVolume(doneSets))}</strong><span>${UNIT} lifted</span></div>
          <div class="wk-number${prItems ? ' is-pr' : ''}"><strong>${Object.keys(flags).length}</strong><span>PRs</span></div>
        </div>
        ${prItems ? `<h4 class="wk-summary-heading">New personal records</h4><ul class="wk-summary-prs">${prItems}</ul>` : ''}
        <h4 class="wk-summary-heading">Exercises</h4>
        <ul class="wk-summary-list">${exerciseItems}</ul>`;
    }

    document.getElementById('session-finish').addEventListener('click', () => {
      if (!state.exercises.some(e => doneOf(e.sets).length)) {
        notify('Complete at least one set before finishing.', 'warning');
        return;
      }
      // The workout ends at the last completed set, so time spent away before tapping
      // Finish doesn't count.
      endedAt = state.lastAt || Date.now();
      finishBody.innerHTML = summaryHTML();
      if (modal) modal.show();
    });

    document.getElementById('finish-save').addEventListener('click', () => {
      const session = {
        id: `session-${state.startedAt}`,
        routineId: routine.id,
        startedAt: new Date(state.startedAt).toISOString(),
        durationMin: Math.max(1, Math.round((endedAt - state.startedAt) / 60000)),
        exercises: state.exercises
          .map(e => ({ ex: e.ex, sets: doneOf(e.sets).map(({ weight, reps }) => ({ weight, reps })) }))
          .filter(e => e.sets.length),
      };
      rest.stop();
      finished = true;
      store.set(STORAGE.history, [...loadRawHistory(), session]);
      store.remove(STORAGE.active);

      clearInterval(clockTimer);
      document.removeEventListener('visibilitychange', keepAwake);
      if (wakeLock) wakeLock.release().catch(() => { /* already released */ });
      document.getElementById('session-finish').disabled = true;
      document.getElementById('finish-actions').hidden = true;
      document.getElementById('finish-done-actions').hidden = false;
      finishBody.querySelector('.wk-summary-hero h3').textContent = 'Workout saved';
      finishBody.querySelector('.wk-summary-icon').innerHTML = '<i class="bi bi-check2"></i>';
      notify('Workout saved to your history.', 'success');
    });
  }

  /* ── Page router ──────────────────────────────────────────── */
  const pages = {
    'workouts': initLibrary,
    'workout-details': initDetails,
    'workout-session': initSession,
  };
  const init = pages[document.body.dataset.page];
  if (init) init();
});
