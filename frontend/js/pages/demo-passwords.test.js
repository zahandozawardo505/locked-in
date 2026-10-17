import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticateDemoAccount, demoAccounts } from './demo-accounts.js';
import { changeDemoPassword, validatePasswordChange, verifyDemoPassword } from './demo-passwords.js';

function memoryStorage() {
  const entries = new Map();
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value), values: () => [...entries.values()] };
}
const alex = demoAccounts.find(({ email }) => email === 'alex@example.com');
const values = { currentPassword: 'Fitness123', newPassword: 'NewFitness456', confirmPassword: 'NewFitness456' };

test('password changes require current password, matching confirmation, and registration password rules', () => {
  assert.deepEqual(validatePasswordChange(values), {});
  assert.ok(validatePasswordChange({ ...values, currentPassword: '' }).currentPassword);
  for (const newPassword of ['short1', 'onlyletters', '12345678', 'Contains 123', 'A1' + 'x'.repeat(127)]) {
    assert.ok(validatePasswordChange({ ...values, newPassword, confirmPassword: newPassword }).newPassword);
  }
  assert.ok(validatePasswordChange({ ...values, confirmPassword: 'Different123' }).confirmPassword);
  assert.ok(validatePasswordChange({ ...values, confirmPassword: '' }).confirmPassword);
  assert.ok(validatePasswordChange({ ...values, newPassword: values.currentPassword, confirmPassword: values.currentPassword }).newPassword);
});

test('wrong current password or mismatched confirmation never changes credentials', async () => {
  const storage = memoryStorage();
  const wrongCurrent = await changeDemoPassword(alex, { ...values, currentPassword: 'Wrong123' }, storage);
  assert.equal(wrongCurrent.ok, false);
  assert.ok(wrongCurrent.errors.currentPassword);
  assert.equal((await changeDemoPassword(alex, { ...values, confirmPassword: '' }, storage)).ok, false);
  assert.equal(storage.values().length, 0);
});

test('new password works for login, old one stops working, and no plaintext password is saved', async () => {
  const storage = memoryStorage();
  assert.equal((await changeDemoPassword(alex, values, storage)).ok, true);
  assert.equal(await authenticateDemoAccount({ email: alex.email, password: values.currentPassword }, storage), null);
  assert.equal((await authenticateDemoAccount({ email: ' ALEX@EXAMPLE.COM ', password: values.newPassword }, storage)).email, alex.email);
  const serialized = storage.values().join('');
  assert.equal(serialized.includes(values.currentPassword), false);
  assert.equal(serialized.includes(values.newPassword), false);
  assert.equal((await authenticateDemoAccount({ email: 'sara@example.com', password: 'Workout123' }, storage)).email, 'sara@example.com');
});

test('subsequent changes require the latest password and separate tab storage keeps the defaults', async () => {
  const storage = memoryStorage();
  await changeDemoPassword(alex, values, storage);
  assert.equal((await changeDemoPassword(alex, values, storage)).ok, false);
  const next = { currentPassword: values.newPassword, newPassword: 'NextFitness789', confirmPassword: 'NextFitness789' };
  assert.equal((await changeDemoPassword(alex, next, storage)).ok, true);
  assert.equal(await verifyDemoPassword(alex, next.newPassword, storage), true);
  assert.equal(await verifyDemoPassword(alex, values.currentPassword, memoryStorage()), true);
});

test('corrupt verifiers fail closed, and blocked storage cannot claim a successful save', async () => {
  const storage = memoryStorage();
  storage.setItem('locked-in:demo-password:alex@example.com', 'invalid JSON');
  await assert.rejects(() => verifyDemoPassword(alex, alex.password, storage));
  const blocked = { getItem: () => null, setItem() { throw new Error('Blocked'); } };
  await assert.rejects(() => changeDemoPassword(alex, values, blocked));
});
