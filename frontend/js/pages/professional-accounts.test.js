import test from 'node:test';
import assert from 'node:assert/strict';
import { registerProfessional, professionalTypes, professionalProfiles } from './professional-accounts.js';
import { authenticateDemoAccount, demoAccounts } from './demo-accounts.js';
import { getDemoSession, startDemoSession, isDemoProfessional, isDemoAdmin, endDemoSession } from './demo-session.js';
import { isProfessionalRoute } from '../routes.js';

function storage() {
  const entries = new Map();
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value), removeItem: (key) => entries.delete(key), contents: () => [...entries.values()].join('') };
}
const reserved = demoAccounts.map(({ email }) => email);
const values = { fullName: 'Test Pro', email: 'pro@example.com', password: 'Professional123', confirmPassword: 'Professional123', professionalType: 'Personal Trainer', bio: 'Fictional professional account for testing.' };

test('coach, nutritionist, and dual signup all support login and Pro-only sessions', async () => {
  for (const professionalType of professionalTypes) {
    const store = storage();
    const result = await registerProfessional({ ...values, professionalType }, reserved, store);
    assert.equal(result.ok, true);
    const account = await authenticateDemoAccount({ email: ' PRO@EXAMPLE.COM ', password: values.password }, store);
    assert.ok(account);
    assert.equal(startDemoSession(account, store), true);
    const session = getDemoSession(store);
    assert.equal(session.profileId, result.profile.id);
    assert.equal(isDemoProfessional(session, store), true);
    assert.equal(isDemoAdmin(session), false);
    assert.equal(store.contents().includes(values.password), false);
    assert.equal(endDemoSession(store), true);
    assert.ok(await authenticateDemoAccount({ email: values.email, password: values.password }, store));
    assert.equal(await authenticateDemoAccount({ email: values.email, password: 'Wrong123' }, store), null);
  }
});

test('rejects duplicate, reserved, weak, mismatched, and invalid-role signups', async () => {
  const store = storage();
  assert.equal((await registerProfessional(values, reserved, store)).ok, true);
  for (const changes of [{ email: ' PRO@EXAMPLE.COM ' }, { email: 'admin@lockedin.com' }, { password: 'short' }, { confirmPassword: 'Wrong123' }, { professionalType: 'admin' }]) {
    assert.equal((await registerProfessional({ ...values, ...changes }, reserved, store)).ok, false);
  }
  assert.equal(professionalProfiles(store).length, 1);
});

test('regular users, admins, and anonymous visitors never have professional permissions', () => {
  const store = storage();
  for (const profileId of ['sara', 'alex', 'omar', 'admin', 'unknown']) assert.equal(isDemoProfessional({ profileId, role: 'professional' }, store), false);
  assert.equal(isDemoProfessional(null, store), false);
});

test('the built-in professional demo account can log in and access only the Pro role', async () => {
  const store = storage();
  const account = await authenticateDemoAccount({ email: 'pro@lockedin.com', password: 'Pro12345' }, store);
  assert.ok(account);
  assert.equal(startDemoSession(account, store), true);
  const session = getDemoSession(store);
  assert.equal(isDemoProfessional(session, store), true);
  assert.equal(isDemoAdmin(session), false);
});

test('Pro Portal aliases and canonical route are guarded', () => {
  for (const path of ['/professionals/dashboard', '/coaches/dashboard', '/coach/dashboard', '/pages/professionals/dashboard.html', '/pages/coaches/dashboard.html', '/pages/coach/dashboard.html']) assert.equal(isProfessionalRoute(path), true, path);
  assert.equal(isProfessionalRoute('/professionals/apply'), false);
});

test('accounts are tab-local and blocked storage does not report successful signup', async () => {
  const store = storage();
  await registerProfessional(values, reserved, store);
  assert.equal(professionalProfiles(storage()).length, 0);
  const blocked = { getItem: () => null, setItem() { throw new Error('Blocked'); } };
  await assert.rejects(() => registerProfessional(values, reserved, blocked));
});
