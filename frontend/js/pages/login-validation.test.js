import test from 'node:test';
import assert from 'node:assert/strict';
import { initialLoginValues, validateLogin } from './login-validation.js';

const validValues = { email: 'alex@example.com', password: 'Fitness123' };

test('accepts valid login input without authenticating it', () => {
  assert.deepEqual(validateLogin(validValues), {});
});

test('requires both fields', () => {
  assert.deepEqual(Object.keys(validateLogin(initialLoginValues)), ['email', 'password']);
});

test('rejects malformed and oversized email addresses', () => {
  for (const email of [' ', 'alex', 'alex@', 'alex@example', 'a b@example.com', 'a@@example.com', `${'a'.repeat(250)}@example.com`]) {
    assert.ok(validateLogin({ ...validValues, email }).email);
  }
});

test('accepts trimmed email input', () => {
  assert.deepEqual(validateLogin({ ...validValues, email: ' alex@example.com ' }), {});
});

test('rejects empty and whitespace-only passwords', () => {
  for (const password of ['', ' ', '\t\n']) {
    assert.ok(validateLogin({ ...validValues, password }).password);
  }
});

test('does not enforce registration complexity rules on login', () => {
  for (const password of ['a', '12345678', 'allletters', 'pass word']) {
    assert.deepEqual(validateLogin({ ...validValues, password }), {});
  }
});

test('enforces the password length limit', () => {
  assert.deepEqual(validateLogin({ ...validValues, password: 'a'.repeat(128) }), {});
  assert.ok(validateLogin({ ...validValues, password: 'a'.repeat(129) }).password);
});

test('does not mutate input or trim the actual password', () => {
  const values = { email: ' alex@example.com ', password: ' sample password ' };
  const original = { ...values };
  validateLogin(values);
  assert.deepEqual(values, original);
});
