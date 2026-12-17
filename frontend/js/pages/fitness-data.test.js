import test from 'node:test';
import assert from 'node:assert/strict';
import {
  accountFitnessData, adjustGoalProgress, chartDateRange, chartEntries, emptyFitnessData, goalProgress, isValidDate, loadFitnessData,
  normalizeGoal, normalizeLog, sampleFitnessData, saveFitnessData, sortedEntries,
  todayDate, toDisplayWeight, toKilograms, validateGoal, validateMeasurement, validateWeight,
} from './fitness-data.js';

const today = '2026-10-11';
const goal = { id: 'goal', title: 'Complete sessions', unit: 'sessions', current: 2, target: 10, deadline: '' };
const weight = { id: 'weight', date: today, weight: 75, notes: '' };
const measurement = { id: 'measurement', date: today, height: 175, waist: null, chest: null, hips: null, notes: '' };
const storage = () => {
  const entries = new Map();
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
};

// UT-53 -> LI-SR-2.5
test('UT-53 chart windows use inclusive calendar-day boundaries and exclude older and future entries', () => {
  assert.deepEqual(chartDateRange('30', '2026-10-22'), { start: '2026-09-23', end: '2026-10-22' });
  assert.deepEqual(chartDateRange('90', '2026-10-22'), { start: '2026-07-25', end: '2026-10-22' });
  assert.equal(chartDateRange('all', today), null);
  const records = ['2026-07-24', '2026-07-25', '2026-09-22', '2026-09-23', '2026-10-22', '2026-10-23'].map((date) => ({ date }));
  assert.deepEqual(chartEntries(records, '30', '2026-10-22').map(({ date }) => date), ['2026-09-23', '2026-10-22']);
  assert.equal(chartEntries(records, '90', '2026-10-22').length, 4);
  assert.equal(chartEntries(records, 'all', '2026-10-22').length, 6);
});

// UT-54 -> LI-SR-2.6
test('UT-54 goal quick controls increment and decrement without negative progress or floating-point drift', () => {
  assert.equal(adjustGoalProgress(goal, 1).current, 3);
  assert.equal(adjustGoalProgress(goal, -1).current, 1);
  assert.equal(adjustGoalProgress({ ...goal, current: 0.3 }, -1).current, 0);
  assert.equal(adjustGoalProgress({ ...goal, current: 2.3 }, 1).current, 3.3);
  assert.equal(adjustGoalProgress({ ...goal, current: 100000 }, 1).current, 100000);
  assert.equal(goal.current, 2);
});

// UT-55 -> LI-SR-2.1
test('UT-55 validates calendar dates including leap years', () => {
  assert.equal(isValidDate('2024-02-29'), true);
  for (const date of ['2026-02-29', '2026-02-30', '2026-13-01', '2026-1-01', '', null]) assert.equal(isValidDate(date), false);
});

// UT-56 -> LI-SR-2.6
test('UT-56 requires a meaningful title, positive target, valid unit and nonnegative progress', () => {
  assert.deepEqual(validateGoal(goal), {});
  for (const title of ['', ' ', 'A', 'x'.repeat(81)]) assert.ok(validateGoal({ ...goal, title }).title);
  for (const target of [0, -1, '', ' ', Infinity, 'bad', true, 100001]) assert.ok(validateGoal({ ...goal, target }).target);
  for (const current of [-1, '', ' ', NaN]) assert.ok(validateGoal({ ...goal, current }).current);
  assert.ok(validateGoal({ ...goal, unit: 'invalid' }).unit);
  assert.ok(validateGoal({ ...goal, deadline: '2026-02-30' }).deadline);
  assert.deepEqual(validateGoal({ ...goal, deadline: '2020-01-01', current: 12 }), {});
});

// UT-57 -> LI-SR-2.6
test('UT-57 goal completion clamps to the 0–100 range', () => {
  assert.equal(goalProgress(goal), 20);
  assert.equal(goalProgress({ ...goal, current: 15 }), 100);
  assert.equal(goalProgress({ ...goal, current: 0 }), 0);
});

// UT-58 -> LI-SR-2.1, LI-SR-2.2
test('UT-58 validates weight ranges, notes, future dates and duplicates', () => {
  assert.deepEqual(validateWeight(weight, [], today), {});
  for (const value of ['', ' ', 0, 19.9, 500.1, Infinity]) assert.ok(validateWeight({ ...weight, weight: value }, [], today).weight);
  for (const value of [20, 500]) assert.deepEqual(validateWeight({ ...weight, weight: value }, [], today), {});
  assert.ok(validateWeight({ ...weight, date: '2026-10-12' }, [], today).date);
  assert.ok(validateWeight({ ...weight, notes: 'x'.repeat(201) }, [], today).notes);
  assert.ok(validateWeight({ ...weight, id: 'another' }, [weight], today).date);
  assert.deepEqual(validateWeight(weight, [weight], today), {});
});

// UT-59 -> LI-SR-2.4
test('UT-59 measurements allow partial records but require at least one valid value', () => {
  assert.deepEqual(validateMeasurement(measurement, [], today), {});
  assert.ok(validateMeasurement({ ...measurement, height: '' }, [], today).height);
  assert.ok(validateMeasurement({ ...measurement, height: 251 }, [], today).height);
  assert.ok(validateMeasurement({ ...measurement, waist: 9 }, [], today).waist);
  assert.deepEqual(validateMeasurement({ ...measurement, height: '', waist: 80 }, [], today), {});
  assert.ok(validateMeasurement({ ...measurement, id: 'other' }, [measurement], today).date);
});

// UT-60 -> LI-SR-2.3
test('UT-60 kg/lb conversions round-trip and preserve negative changes', () => {
  assert.ok(Math.abs(toKilograms(toDisplayWeight(75, 'lb'), 'lb') - 75) < 1e-10);
  assert.ok(toDisplayWeight(-1, 'lb') < 0);
  assert.equal(toKilograms('75', 'kg'), 75);
});

// UT-61 -> LI-SR-2.5
test('UT-61 chronological ordering and chart range filtering do not mutate history', () => {
  const records = [{ id: 'late', date: '2026-10-11' }, { id: 'old', date: '2026-08-01' }, { id: 'boundary', date: '2026-09-12' }, { id: 'outside', date: '2026-09-11' }];
  assert.equal(sortedEntries(records)[0].id, 'old');
  assert.equal(records[0].id, 'late');
  assert.deepEqual(chartEntries(records, '30', today).map(({ id }) => id), ['boundary', 'late']);
  assert.equal(chartEntries(records, 'all', today).length, 4);
  assert.equal(chartEntries([], '90', today).length, 0);
});

// UT-62 -> LI-SR-2.4, LI-SR-2.6
test('UT-62 normalization keeps only intended fields and preserves empty measurements', () => {
  assert.deepEqual(normalizeGoal({ ...goal, title: ' My goal ', current: '2', password: 'ignored' }), { ...goal, title: 'My goal' });
  assert.deepEqual(normalizeLog({ ...measurement, waist: '', extra: 'ignored', notes: ' Note ' }, 'measurements'), { ...measurement, notes: 'Note' });
});

// UT-63 -> LI-SR-1.4
test('UT-63 fitness data persists per user without including credentials', () => {
  const store = storage();
  const data = { ...emptyFitnessData(), goals: [goal], weights: [weight], measurements: [measurement] };
  assert.equal(saveFitnessData('alex', data, store), true);
  assert.deepEqual(loadFitnessData('alex', store), data);
  assert.deepEqual(loadFitnessData('sara', store), accountFitnessData('sara'));
  assert.equal(saveFitnessData('unknown', data, store), false);
});

// UT-64 -> LI-NFR-2.1
test('UT-64 corrupt data, duplicate dates, invalid preferences, and blocked storage are safe', () => {
  const store = storage();
  for (const data of [null, {}, { ...emptyFitnessData(), settings: {} }, { ...emptyFitnessData(), weights: [weight, { ...weight, id: 'other' }] }]) {
    store.setItem('locked-in:fitness:alex', JSON.stringify(data));
    assert.deepEqual(loadFitnessData('alex', store), emptyFitnessData());
    assert.equal(saveFitnessData('alex', data, store), false);
  }
  store.setItem('locked-in:fitness:alex', 'not JSON');
  assert.deepEqual(loadFitnessData('alex', store), emptyFitnessData());
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(saveFitnessData('alex', emptyFitnessData(), blocked), false);
  assert.deepEqual(loadFitnessData('alex', blocked), emptyFitnessData());
});

// UT-65 -> LI-SR-2.1
test('UT-65 invalid saves never overwrite existing valid records', () => {
  const store = storage();
  const data = { ...emptyFitnessData(), goals: [goal] };
  saveFitnessData('alex', data, store);
  assert.equal(saveFitnessData('alex', { ...data, goals: [{ ...goal, target: 0 }] }, store), false);
  assert.deepEqual(loadFitnessData('alex', store), data);
});

// UT-66 -> LI-SR-2.1
test('UT-66 sample data is valid and all dates are in the past or present', () => {
  const sample = sampleFitnessData();
  assert.equal(saveFitnessData('alex', sample, storage()), true);
  assert.ok(sample.weights.every(({ date }) => date <= todayDate()));
  assert.equal(goalProgress(sample.goals.at(-1)), 100);
});

// UT-67 -> LI-SR-2.6
test('UT-67 built-in accounts get distinct starter goals and history only on their first load', () => {
  const store = storage();
  for (const id of ['alex', 'sara', 'omar', 'admin', 'professional']) {
    const initial = loadFitnessData(id, store);
    assert.equal(initial.goals.length, 3);
    assert.equal(initial.weights.length, 5);
    assert.equal(initial.measurements.length, 3);
    assert.equal(saveFitnessData(id, initial, store), true);
    assert.deepEqual(loadFitnessData(id, store), initial);
  }
  assert.notEqual(loadFitnessData('sara', store).weights[0].weight, loadFitnessData('omar', store).weights[0].weight);
  saveFitnessData('alex', emptyFitnessData(), store);
  assert.deepEqual(loadFitnessData('alex', store), emptyFitnessData());
});
