// Training numbers for the profile dashboard, computed from the workout history
// that js/pages/workouts.js saves: [{ id, routineId, startedAt, durationMin, exercises: [{ ex, sets: [{ weight, reps }] }] }].

const DAY = 86400000;

export function exerciseName(id) {
  const text = String(id || '').replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return d;
}

const volume = (sessions) => sessions.reduce((sum, s) => sum + s.exercises.reduce((n, e) => n + e.sets.reduce((v, set) => v + set.weight * set.reps, 0), 0), 0);

/** Heavier wins; with equal weight more reps wins (bodyweight sets compare reps). */
const better = (a, b) => (b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps) ? b : a);

export function trainingSummary(history, now = new Date(), weeks = 8) {
  const sessions = (Array.isArray(history) ? history : [])
    .filter((s) => s && Array.isArray(s.exercises) && !Number.isNaN(new Date(s.startedAt).getTime()))
    .sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt));
  const weekStart = startOfWeek(now);
  const thisWeek = sessions.filter((s) => new Date(s.startedAt) >= weekStart);
  const last30 = sessions.filter((s) => now - new Date(s.startedAt) <= 30 * DAY);

  const weekly = Array.from({ length: weeks }, (_, i) => {
    const start = new Date(weekStart.getTime() - (weeks - 1 - i) * 7 * DAY);
    const end = new Date(start.getTime() + 7 * DAY);
    const inWeek = sessions.filter((s) => new Date(s.startedAt) >= start && new Date(s.startedAt) < end);
    return { start: start.toISOString().slice(0, 10), sessions: inWeek.length, volume: Math.round(volume(inWeek)) };
  });

  const byExercise = new Map();
  sessions.forEach((session) => session.exercises.forEach((exercise) => {
    if (!exercise.sets.length) return;
    const top = exercise.sets.reduce(better);
    const entry = { weight: top.weight, reps: top.reps, date: session.startedAt.slice(0, 10) };
    const current = byExercise.get(exercise.ex);
    if (!current) byExercise.set(exercise.ex, { first: entry, best: entry, sessions: 1 });
    else byExercise.set(exercise.ex, { ...current, best: better(current.best, entry), sessions: current.sessions + 1 });
  }));
  const records = [...byExercise].map(([ex, item]) => ({
    ex, name: exerciseName(ex), ...item,
    gain: item.best.weight > 0 ? +(item.best.weight - item.first.weight).toFixed(2) : item.best.reps - item.first.reps,
    unit: item.best.weight > 0 ? 'kg' : 'reps',
  })).sort((a, b) => b.gain - a.gain || b.sessions - a.sessions);

  return {
    total: sessions.length,
    thisWeek: thisWeek.length,
    weekVolume: Math.round(volume(thisWeek)),
    last30: last30.length,
    minutes30: last30.reduce((sum, s) => sum + (s.durationMin || 0), 0),
    weekly, records,
  };
}
