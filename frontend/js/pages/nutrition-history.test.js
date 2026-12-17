import test from 'node:test';
import assert from 'node:assert/strict';
import { loadNutritionHistory, saveNutritionHistory, sampleNutritionHistory, nutritionTotals } from './nutrition-history.js';

const storage = () => {
  const entries = new Map();
  return { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
};

// UT-76 -> LI-SR-3.3
test('UT-76 built-in accounts start with five dated sample days, not fake meals today', () => {
  for (const id of ['alex', 'sara', 'omar', 'admin', 'professional']) {
    const data = sampleNutritionHistory(id, '2026-10-22');
    assert.equal(data.days.length, 5);
    assert.equal(data.days[0].date, '2026-10-21');
    assert.ok(data.days.every(day => day.sample && day.meals.length === 4));
    assert.equal(saveNutritionHistory(id, data, storage()), true);
  }
  assert.deepEqual(sampleNutritionHistory(undefined).days, []);
  assert.deepEqual(sampleNutritionHistory('new-account').days, []);
});

// UT-77 -> LI-SR-3.1, LI-SR-3.3
test('UT-77 nutrition data persists per account and never replaces saved or cleared entries', () => {
  const store = storage();
  const data = loadNutritionHistory('alex', store, '2026-10-22');
  data.days[0].meals[0].name = 'My saved meal';
  assert.equal(saveNutritionHistory('alex', data, store), true);
  assert.deepEqual(loadNutritionHistory('alex', store), data);
  assert.notEqual(loadNutritionHistory('sara', store).days[0].meals[0].name, 'My saved meal');
  assert.equal(saveNutritionHistory('alex', { days: [], targets: null }, store), true);
  assert.deepEqual(loadNutritionHistory('alex', store).days, []);
});

// UT-78 -> LI-SR-3.2
test('UT-78 totals are computed from the actual meals and invalid saves do not overwrite history', () => {
  assert.deepEqual(nutritionTotals([{ cal: 100, protein: 5, carbs: 10, fat: 4 }, { cal: 200, protein: 15, carbs: 20, fat: 8 }]), { cal: 300, protein: 20, carbs: 30, fat: 12 });
  const store = storage();
  const initial = loadNutritionHistory('alex', store);
  assert.equal(saveNutritionHistory('alex', { days: [{}], targets: null }, store), false);
  assert.deepEqual(loadNutritionHistory('alex', store), initial);
  const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
  assert.deepEqual(loadNutritionHistory('alex', blocked), { days: [], targets: null });
  assert.equal(saveNutritionHistory('alex', initial, blocked), false);
});
