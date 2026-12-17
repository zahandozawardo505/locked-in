import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePasswordChange } from './demo-passwords.js';

const values = { currentPassword: 'Fitness123', newPassword: 'NewFitness456', confirmPassword: 'NewFitness456' };

// UT-42 -> LI-SR-1.5, LI-SR-1.2
test('UT-42 password changes require current password, matching confirmation, and registration password rules', () => {
  assert.deepEqual(validatePasswordChange(values), {});
  assert.ok(validatePasswordChange({ ...values, currentPassword: '' }).currentPassword);
  for (const newPassword of ['short1', 'onlyletters', '12345678', 'Contains 123', 'A1' + 'x'.repeat(127)]) {
    assert.ok(validatePasswordChange({ ...values, newPassword, confirmPassword: newPassword }).newPassword);
  }
  assert.ok(validatePasswordChange({ ...values, confirmPassword: 'Different123' }).confirmPassword);
  assert.ok(validatePasswordChange({ ...values, confirmPassword: '' }).confirmPassword);
  assert.ok(validatePasswordChange({ ...values, newPassword: values.currentPassword, confirmPassword: values.currentPassword }).newPassword);
});

