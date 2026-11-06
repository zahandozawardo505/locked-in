import test from 'node:test';
import assert from 'node:assert/strict';
import { professionalTypes } from './professional-accounts.js';
import { isProfessionalRoute } from '../routes.js';

test('professional types match the server choices', () => {
  assert.deepEqual(professionalTypes, ['Personal Trainer', 'Sports Nutritionist', 'Dual Specialist']);
});

test('Pro Portal aliases and canonical route are guarded', () => {
  for (const path of ['/professionals/dashboard', '/coaches/dashboard', '/coach/dashboard', '/pages/professionals/dashboard.html', '/pages/coaches/dashboard.html', '/pages/coach/dashboard.html']) assert.equal(isProfessionalRoute(path), true, path);
  assert.equal(isProfessionalRoute('/professionals/apply'), false);
});
