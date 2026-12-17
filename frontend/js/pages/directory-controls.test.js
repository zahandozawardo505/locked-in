import test from 'node:test';
import assert from 'node:assert/strict';
import { sortDirectoryEntries } from './directory-controls.js';
const entries = [
  { index: 0, price: 60, rating: 4.8, experience: 8 },
  { index: 1, price: 45, rating: 4.9, experience: 5 },
  { index: 2, price: 75, rating: 4.8, experience: 10 },
];
// UT-51 -> LI-SR-5.2
test('UT-51 sorts by price in both directions, top rating, and experience', () => {
  const order = (sort) => sortDirectoryEntries(entries, sort).map(({ index }) => index);
  assert.deepEqual(order('price-low'), [1, 0, 2]);
  assert.deepEqual(order('price-high'), [2, 0, 1]);
  assert.deepEqual(order('rating'), [1, 0, 2]);
  assert.deepEqual(order('experience'), [2, 0, 1]);
});
// UT-52 -> LI-SR-5.2
test('UT-52 sorting is stable and does not mutate the source array', () => {
  const before = structuredClone(entries);
  sortDirectoryEntries(entries, 'rating');
  assert.deepEqual(entries, before);
  assert.deepEqual(sortDirectoryEntries([], 'rating'), []);
});
