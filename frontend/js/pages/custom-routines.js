// Member-built routines. Pure helpers so the builder rules can be tested without a page.
export const CUSTOM_PREFIX = 'custom-';
export const MAX_EXERCISES = 20;

/** Adds the fields the routine pages expect (muscles, duration, level, photo) to a saved custom routine. */
export function toRoutine(custom, { exerciseById, builtIn }) {
  const exercises = custom.exercises.filter((item) => exerciseById(item.ex));
  const muscles = [...new Set(exercises.map((item) => exerciseById(item.ex).muscle))];
  // About 45 seconds per set plus the rest after it, rounded to 5 minutes.
  const seconds = exercises.reduce((sum, item) => sum + item.sets * (45 + item.rest), 0);
  const lookalike = builtIn.find((routine) => routine.muscles.includes(muscles[0])) || builtIn[0];
  // Routine pages insert names as HTML, so angle brackets are dropped here.
  const plain = (text) => String(text || '').replace(/[<>]/g, '');
  return {
    ...custom, name: plain(custom.name), exercises, muscles, custom: true,
    goal: custom.goal || 'Strength', level: 'Custom',
    duration: Math.max(5, Math.round(seconds / 300) * 5),
    description: plain(custom.description) || 'A routine you built.',
    photo: lookalike?.photo,
  };
}

/** Returns a list of problems with a draft routine; an empty list means it can be saved. */
export function routineProblems(draft, exerciseById) {
  const problems = [];
  if (!draft.name?.trim()) problems.push('Give the routine a name.');
  if (draft.name?.length > 80) problems.push('Keep the name under 80 characters.');
  if (/[<>]/.test(`${draft.name}${draft.description || ''}`)) problems.push('Leave out < and > in the name and notes.');
  if (!draft.exercises?.length) problems.push('Add at least one exercise.');
  if (draft.exercises?.length > MAX_EXERCISES) problems.push(`Use at most ${MAX_EXERCISES} exercises.`);
  (draft.exercises || []).forEach((item, index) => {
    const n = index + 1;
    if (!exerciseById(item.ex)) problems.push(`Exercise ${n}: choose an exercise.`);
    if (!Number.isInteger(item.sets) || item.sets < 1 || item.sets > 10) problems.push(`Exercise ${n}: sets must be 1 to 10.`);
    if (!/^\d{1,3}(-\d{1,3})?$/.test(item.reps || '')) problems.push(`Exercise ${n}: reps look like 8 or 8-12.`);
    if (!Number.isInteger(item.rest) || item.rest < 0 || item.rest > 600) problems.push(`Exercise ${n}: rest must be 0 to 600 seconds.`);
    if (!(item.weight >= 0 && item.weight <= 1000)) problems.push(`Exercise ${n}: weight must be 0 to 1000 kg.`);
  });
  return problems;
}

export function newRoutineId(now = Date.now(), random = Math.random) {
  return `${CUSTOM_PREFIX}${now.toString(36)}${Math.floor(random() * 1e6).toString(36)}`;
}

/** Replace or append a routine and return the new list (never mutates). */
export function upsertRoutine(list, routine) {
  const index = list.findIndex((item) => item.id === routine.id);
  if (index === -1) return [...list, routine];
  return list.map((item, i) => (i === index ? routine : item));
}
