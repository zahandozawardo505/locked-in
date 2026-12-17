import test from 'node:test';
import assert from 'node:assert/strict';
import { initialLoginValues, validateLogin } from './login-validation.js';

const validValues = { email: 'alex@example.com', password: 'Fitness123' };

// UT-68 -> LI-SR-1.3
test('UT-68 accepts valid login input without authenticating it', () => {
  assert.deepEqual(validateLogin(validValues), {});
});

// UT-69 -> LI-SR-1.2
test('UT-69 requires both fields', () => {
  assert.deepEqual(Object.keys(validateLogin(initialLoginValues)), ['email', 'password']);
});

// UT-70 -> LI-SR-1.2
test('UT-70 rejects malformed and oversized email addresses', () => {
  for (const email of [' ', 'alex', 'alex@', 'alex@example', 'a b@example.com', 'a@@example.com', `${'a'.repeat(250)}@example.com`]) {
    assert.ok(validateLogin({ ...validValues, email }).email);
  }
});

// UT-71 -> LI-SR-1.2
test('UT-71 accepts trimmed email input', () => {
  assert.deepEqual(validateLogin({ ...validValues, email: ' alex@example.com ' }), {});
});

// UT-72 -> LI-SR-1.2
test('UT-72 rejects empty and whitespace-only passwords', () => {
  for (const password of ['', ' ', '\t\n']) {
    assert.ok(validateLogin({ ...validValues, password }).password);
  }
});

// UT-73 -> LI-SR-1.3
test('UT-73 does not enforce registration complexity rules on login', () => {
  for (const password of ['a', '12345678', 'allletters', 'pass word']) {
    assert.deepEqual(validateLogin({ ...validValues, password }), {});
  }
});

// UT-74 -> LI-SR-1.2
test('UT-74 enforces the password length limit', () => {
  assert.deepEqual(validateLogin({ ...validValues, password: 'a'.repeat(128) }), {});
  assert.ok(validateLogin({ ...validValues, password: 'a'.repeat(129) }).password);
});

// UT-75 -> LI-SR-1.2
test('UT-75 does not mutate input or trim the actual password', () => {
  const values = { email: ' alex@example.com ', password: ' sample password ' };
  const original = { ...values };
  validateLogin(values);
  assert.deepEqual(values, original);
});
