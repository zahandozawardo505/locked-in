import test from 'node:test';
import assert from 'node:assert/strict';
import { initialRegistrationValues, validateRegistration } from './registration-validation.js';

const validValues = {
  fullName: 'Alex Smith',
  email: 'alex@example.com',
  password: 'Fitness123',
  confirmPassword: 'Fitness123',
};

test('accepts valid registration details', () => {
  assert.deepEqual(validateRegistration(validValues), {});
});

test('requires every field', () => {
  assert.deepEqual(Object.keys(validateRegistration(initialRegistrationValues)), Object.keys(initialRegistrationValues));
});

test('validates trimmed name length without restricting international names', () => {
  for (const fullName of [' ', ' A ', 'A'.repeat(101)]) {
    assert.ok(validateRegistration({ ...validValues, fullName }).fullName);
  }
  assert.deepEqual(validateRegistration({ ...validValues, fullName: ' أحمد محمد ' }), {});
});

test('validates email format and length', () => {
  for (const email of ['alex', 'alex@', 'alex@example', 'a b@example.com', 'a@@example.com', `${'a'.repeat(250)}@example.com`]) {
    assert.ok(validateRegistration({ ...validValues, email }).email);
  }
  assert.deepEqual(validateRegistration({ ...validValues, email: ' alex@example.com ' }), {});
});

test('enforces password rules', () => {
  for (const password of ['Ab123', 'abcdefgh', '12345678', 'Fitness 123', 'A1' + 'a'.repeat(127)]) {
    assert.ok(validateRegistration({ ...validValues, password, confirmPassword: password }).password);
  }
});

test('accepts passwords at length boundaries', () => {
  for (const password of ['Fitness1', 'A1' + 'a'.repeat(126)]) {
    assert.deepEqual(validateRegistration({ ...validValues, password, confirmPassword: password }), {});
  }
});

test('requires matching password confirmation', () => {
  for (const confirmPassword of ['', 'fitness123', 'Fitness123 ']) {
    assert.ok(validateRegistration({ ...validValues, confirmPassword }).confirmPassword);
  }
});

test('does not mutate form values', () => {
  const values = { ...validValues, fullName: ' Alex Smith ' };
  validateRegistration(values);
  assert.equal(values.fullName, ' Alex Smith ');
});
