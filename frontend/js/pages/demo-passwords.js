import { passwordValidationError } from './registration-validation.js';

export const emptyPasswordChange = { currentPassword: '', newPassword: '', confirmPassword: '' };
const keyFor = (email) => `locked-in:demo-password:${email}`;
const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const bytesFromHex = (text) => new Uint8Array(text.match(/../g).map((pair) => parseInt(pair, 16)));

export function validatePasswordChange(values) {
  const errors = {};
  if (!values.currentPassword.trim() || values.currentPassword.length > 128) errors.currentPassword = 'Enter your current password (up to 128 characters).';
  const passwordError = passwordValidationError(values.newPassword);
  if (passwordError) errors.newPassword = passwordError;
  else if (values.newPassword === values.currentPassword) errors.newPassword = 'Choose a password different from your current password.';
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your new password.';
  else if (values.confirmPassword !== values.newPassword) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}

async function derive(password, salt) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('Password changes require a browser with Web Crypto on localhost or HTTPS.');
  const key = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const result = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 210000 }, key, 256);
  return hex(new Uint8Array(result));
}

export async function createDemoPasswordVerifier(password) {
  const error = passwordValidationError(password);
  if (error) throw new Error(error);
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return { version: 1, salt: hex(salt), hash: await derive(password, salt) };
}

export async function verifyDemoPassword(account, password, storage) {
  if (!account || typeof password !== 'string') return false;
  const store = storage ?? globalThis.sessionStorage;
  const raw = store.getItem(keyFor(account.email)) || (account.verifier ? JSON.stringify(account.verifier) : null);
  if (!raw) return password === account.password;
  let saved;
  try { saved = JSON.parse(raw); } catch { /* Invalid verifiers must not fall back to the public password. */ }
  if (saved?.version !== 1 || !/^[a-f0-9]{32}$/.test(saved?.salt || '') || !/^[a-f0-9]{64}$/.test(saved?.hash || '')) {
    throw new Error('Demo password data is invalid. Close this tab session to reset the demo credentials.');
  }
  return await derive(password, bytesFromHex(saved.salt)) === saved.hash;
}

export async function changeDemoPassword(account, values, storage) {
  const errors = validatePasswordChange(values);
  if (Object.keys(errors).length) return { ok: false, errors };
  if (!await verifyDemoPassword(account, values.currentPassword, storage)) {
    return { ok: false, errors: { currentPassword: 'Your current password is incorrect.' } };
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(values.newPassword, salt);
  // A salted verifier only: never persist the entered password in plain text.
  (storage ?? globalThis.sessionStorage).setItem(keyFor(account.email), JSON.stringify({ version: 1, salt: hex(salt), hash }));
  return { ok: true, errors: {} };
}
