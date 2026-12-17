import assert from 'node:assert/strict';
import test from 'node:test';
import { exerciseName, startOfWeek, trainingSummary } from './training-stats.js';

const session = (id, startedAt, exercises, durationMin = 50) => ({ id, routineId: 'push-day', startedAt, durationMin, exercises });
const now = new Date('2026-12-17T12:00:00'); // a Thursday
const history = [
  session('a', '2026-11-20T18:00:00', [{ ex: 'bench-press', sets: [{ weight: 50, reps: 8 }, { weight: 55, reps: 5 }] }, { ex: 'pull-up', sets: [{ weight: 0, reps: 6 }] }]),
  session('b', '2026-12-08T18:00:00', [{ ex: 'bench-press', sets: [{ weight: 60, reps: 6 }] }]),
  session('c', '2026-12-15T18:00:00', [{ ex: 'bench-press', sets: [{ weight: 60, reps: 8 }] }, { ex: 'pull-up', sets: [{ weight: 0, reps: 9 }] }], 40),
];

// UT-120 -> LI-SR-2.7
test('UT-120 training summary counts this week, last 30 days and weekly volume', () => {
  const summary = trainingSummary(history, now);
  assert.equal(startOfWeek(now).getDay(), 1);
  assert.equal(summary.total, 3);
  assert.equal(summary.thisWeek, 1);
  assert.equal(summary.weekVolume, 480);
  assert.equal(summary.last30, 3);
  assert.equal(summary.minutes30, 140);
  assert.equal(summary.weekly.length, 8);
  assert.deepEqual(summary.weekly.slice(-2).map((w) => w.volume), [360, 480]);
});

// UT-121 -> LI-SR-2.7, LI-SR-4.5
test('UT-121 personal records compare first and best sets', () => {
  const [bench, pullUp] = trainingSummary(history, now).records;
  assert.equal(bench.name, 'Bench press');
  assert.deepEqual(bench.first, { weight: 55, reps: 5, date: '2026-11-20' });
  assert.deepEqual(bench.best, { weight: 60, reps: 8, date: '2026-12-15' });
  assert.equal(bench.gain, 5);
  assert.equal(pullUp.unit, 'reps');
  assert.equal(pullUp.gain, 3);
  assert.equal(exerciseName('romanian-deadlift'), 'Romanian deadlift');
  assert.equal(trainingSummary(null, now).total, 0);
});
