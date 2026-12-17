import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCount, parseCount } from './count.js';

// UT-102 -> LI-NFR-3.1
test('UT-102 the first number is found and its surroundings are kept', () => {
  assert.deepEqual(parseCount('$41,104'), { prefix: '$', suffix: '', value: 41104, decimals: 0, grouped: true });
  assert.deepEqual(parseCount('2.4K+'), { prefix: '', suffix: 'K+', value: 2.4, decimals: 1, grouped: false });
  assert.deepEqual(parseCount('3 / 5'), { prefix: '', suffix: ' / 5', value: 3, decimals: 0, grouped: false });
  assert.deepEqual(parseCount('+2.0 kg'), { prefix: '+', suffix: ' kg', value: 2, decimals: 1, grouped: false });
  assert.equal(parseCount('-1.5 kg').value, -1.5);
});

// UT-103 -> LI-NFR-3.1
test('UT-103 text without a number, or zero, is left alone', () => {
  for (const text of ['—', '', 'Not provided', '0', '0 / 3', null]) assert.equal(parseCount(text), null, String(text));
});

// UT-104 -> LI-NFR-3.1
test('UT-104 in-between values keep the original format', () => {
  const money = parseCount('$41,104');
  assert.equal(formatCount(money, 0), '$0');
  assert.equal(formatCount(money, 20552.4), '$20,552');
  assert.equal(formatCount(money, 41104), '$41,104');
  const weight = parseCount('77.5 kg');
  assert.equal(formatCount(weight, 38.75), '38.8 kg');
  const loss = parseCount('-1.5 kg');
  assert.equal(formatCount(loss, -0.01), '0.0 kg');
  assert.equal(formatCount(loss, -0.75), '-0.8 kg');
});
