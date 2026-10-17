import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticateDemoAccount, demoAccounts } from './demo-accounts.js';
const emptyStorage = { getItem: () => null };

test('each test account can log in without exposing its password in the result', async () => {
  for (const account of demoAccounts) {
    assert.deepEqual(await authenticateDemoAccount(account, emptyStorage), {
      fullName: account.fullName,
      email: account.email,
    });
  }
});

test('normalizes email case and surrounding whitespace', async () => {
  assert.equal((await authenticateDemoAccount({ email: ' ALEX@EXAMPLE.COM ', password: 'Fitness123' }, emptyStorage)).email, 'alex@example.com');
});

test('rejects unknown email addresses and incorrect passwords', async () => {
  for (const values of [
    { email: 'unknown@example.com', password: 'Fitness123' },
    { email: 'alex@example.com', password: 'Wrong123' },
    { email: 'alex@example.com', password: 'fitness123' },
    { email: 'alex@example.com', password: ' Fitness123 ' },
    { email: 'alex@example.com', password: 'Workout123' },
    { email: '', password: '' },
  ]) {
    assert.equal(await authenticateDemoAccount(values, emptyStorage), null);
  }
});

test('does not modify input credentials', async () => {
  const values = { email: ' ALEX@EXAMPLE.COM ', password: 'Fitness123' };
  const original = { ...values };
  await authenticateDemoAccount(values, emptyStorage);
  assert.deepEqual(values, original);
});
