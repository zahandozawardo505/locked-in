import test from 'node:test';
import assert from 'node:assert/strict';
import { pictureFileError } from './profile-picture.js';

test('accepts supported images up to the size limit', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) assert.equal(pictureFileError({ type, size: 2 * 1024 * 1024 }), null);
});
test('rejects missing, empty, oversized, and unsupported images', () => {
  assert.ok(pictureFileError(null));
  for (const file of [{ type: 'image/png', size: 0 }, { type: 'image/png', size: 2097153 }, { type: 'image/svg+xml', size: 100 }, { type: 'text/plain', size: 100 }]) assert.ok(pictureFileError(file));
});
