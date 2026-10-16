import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticateDemoAccount, demoAccounts } from './demo-accounts.js';

test('each test account can log in without exposing its password in the result', () => {
  for (const account of demoAccounts) {
    assert.deepEqual(authenticateDemoAccount(account), {
      fullName: account.fullName,
      email: account.email,
    });
  }
});

test('normalizes email case and surrounding whitespace', () => {
  assert.equal(authenticateDemoAccount({ email: ' ALEX@EXAMPLE.COM ', password: 'Fitness123' }).email, 'alex@example.com');
});

test('rejects unknown email addresses and incorrect passwords', () => {
  for (const values of [
    { email: 'unknown@example.com', password: 'Fitness123' },
    { email: 'alex@example.com', password: 'Wrong123' },
    { email: 'alex@example.com', password: 'fitness123' },
    { email: 'alex@example.com', password: ' Fitness123 ' },
    { email: 'alex@example.com', password: 'Workout123' },
    { email: '', password: '' },
  ]) {
    assert.equal(authenticateDemoAccount(values), null);
  }
});

test('does not modify input credentials', () => {
  const values = { email: ' ALEX@EXAMPLE.COM ', password: 'Fitness123' };
  const original = { ...values };
  authenticateDemoAccount(values);
  assert.deepEqual(values, original);
});
