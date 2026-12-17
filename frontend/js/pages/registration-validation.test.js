import test from 'node:test';
import assert from 'node:assert/strict';
import { initialRegistrationValues, validateRegistration } from './registration-validation.js';

const validValues = {
  fullName: 'Alex Smith',
  email: 'alex@example.com',
  password: 'Fitness123',
  confirmPassword: 'Fitness123',
};

// UT-94 -> LI-SR-1.2
test('UT-94 accepts valid registration details', () => {
  assert.deepEqual(validateRegistration(validValues), {});
});

// UT-95 -> LI-SR-1.2
test('UT-95 requires every field', () => {
  assert.deepEqual(Object.keys(validateRegistration(initialRegistrationValues)), Object.keys(initialRegistrationValues));
});

// UT-96 -> LI-SR-1.2
test('UT-96 validates trimmed name length without restricting international names', () => {
  for (const fullName of [' ', ' A ', 'A'.repeat(101)]) {
    assert.ok(validateRegistration({ ...validValues, fullName }).fullName);
  }
  assert.deepEqual(validateRegistration({ ...validValues, fullName: ' أحمد محمد ' }), {});
});

// UT-97 -> LI-SR-1.2
test('UT-97 validates email format and length', () => {
  for (const email of ['alex', 'alex@', 'alex@example', 'a b@example.com', 'a@@example.com', `${'a'.repeat(250)}@example.com`]) {
    assert.ok(validateRegistration({ ...validValues, email }).email);
  }
  assert.deepEqual(validateRegistration({ ...validValues, email: ' alex@example.com ' }), {});
});

// UT-98 -> LI-SR-1.2
test('UT-98 enforces password rules', () => {
  for (const password of ['Ab123', 'abcdefgh', '12345678', 'Fitness 123', 'A1' + 'a'.repeat(127)]) {
    assert.ok(validateRegistration({ ...validValues, password, confirmPassword: password }).password);
  }
});

// UT-99 -> LI-SR-1.2
test('UT-99 accepts passwords at length boundaries', () => {
  for (const password of ['Fitness1', 'A1' + 'a'.repeat(126)]) {
    assert.deepEqual(validateRegistration({ ...validValues, password, confirmPassword: password }), {});
  }
});

// UT-100 -> LI-SR-1.2
test('UT-100 requires matching password confirmation', () => {
  for (const confirmPassword of ['', 'fitness123', 'Fitness123 ']) {
    assert.ok(validateRegistration({ ...validValues, confirmPassword }).confirmPassword);
  }
});

// UT-101 -> LI-SR-1.2
test('UT-101 does not mutate form values', () => {
  const values = { ...validValues, fullName: ' Alex Smith ' };
  validateRegistration(values);
  assert.equal(values.fullName, ' Alex Smith ');
});
