import test from 'node:test';
import assert from 'node:assert/strict';
import { professionalTypes } from './professional-accounts.js';
import { isProfessionalRoute } from '../routes.js';

// UT-79 -> LI-SR-5.1
test('UT-79 professional types match the server choices', () => {
  assert.deepEqual(professionalTypes, ['Personal Trainer', 'Sports Nutritionist', 'Dual Specialist']);
});

// UT-80 -> LI-SR-1.4, LI-SR-5.3
test('UT-80 Pro Portal aliases and canonical route are guarded', () => {
  for (const path of ['/professionals/dashboard', '/coaches/dashboard', '/coach/dashboard', '/pages/professionals/dashboard.html', '/pages/coaches/dashboard.html', '/pages/coach/dashboard.html']) assert.equal(isProfessionalRoute(path), true, path);
  assert.equal(isProfessionalRoute('/professionals/apply'), false);
});
