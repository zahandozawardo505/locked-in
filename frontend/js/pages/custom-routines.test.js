import assert from 'node:assert/strict';
import test from 'node:test';
import { newRoutineId, routineProblems, toRoutine, upsertRoutine } from './custom-routines.js';

const catalogue = { 'bench-press': { muscle: 'Chest' }, 'db-row': { muscle: 'Back' } };
const exerciseById = (id) => catalogue[id];
const builtIn = [{ id: 'pull-day', muscles: ['Back'], photo: 'pull' }, { id: 'push-day', muscles: ['Chest'], photo: 'push' }];

// UT-117 -> LI-SR-4.7
test('UT-117 custom routine gets muscles, duration and a matching photo', () => {
  const routine = toRoutine({ id: 'custom-a', name: 'Mine', goal: '', exercises: [
    { ex: 'bench-press', sets: 3, reps: '8', rest: 90, weight: 40 },
    { ex: 'gone-exercise', sets: 3, reps: '8', rest: 90, weight: 40 },
    { ex: 'db-row', sets: 3, reps: '10', rest: 60, weight: 20 },
  ] }, { exerciseById, builtIn });
  assert.deepEqual(routine.muscles, ['Chest', 'Back']);
  assert.equal(routine.exercises.length, 2);
  assert.equal(routine.duration, 10); // 3 x 135 s + 3 x 105 s = 12 min, rounded to 5
  assert.equal(routine.photo, 'push');
  assert.equal(routine.custom, true);
  assert.equal(routine.goal, 'Strength');
});

// UT-118 -> LI-SR-4.7
test('UT-118 routine builder rejects incomplete drafts', () => {
  assert.deepEqual(routineProblems({ name: 'Ok', exercises: [{ ex: 'db-row', sets: 3, reps: '8-12', rest: 60, weight: 0 }] }, exerciseById), []);
  const problems = routineProblems({ name: ' ', exercises: [{ ex: 'nope', sets: 0, reps: 'lots', rest: 900, weight: -1 }] }, exerciseById);
  assert.equal(problems.length, 6);
  assert.match(routineProblems({ name: 'x', exercises: [] }, exerciseById)[0], /at least one/);
});

// UT-119 -> LI-SR-4.7
test('UT-119 routines are added or replaced by id without mutation', () => {
  const list = [{ id: 'custom-1', name: 'A' }];
  const added = upsertRoutine(list, { id: 'custom-2', name: 'B' });
  const replaced = upsertRoutine(added, { id: 'custom-1', name: 'A2' });
  assert.deepEqual(replaced.map((r) => r.name), ['A2', 'B']);
  assert.equal(list[0].name, 'A');
  assert.match(newRoutineId(1000, () => 0.5), /^custom-rs/);
});
