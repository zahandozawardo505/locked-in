import { validateRegistration } from './registration-validation.js';
import { createDemoPasswordVerifier } from './demo-passwords.js';

const key = 'locked-in:professional-accounts';
export const professionalTypes = ['Personal Trainer', 'Sports Nutritionist', 'Dual Specialist'];

export function readProfessionalAccounts(storage) {
  try {
    const records = JSON.parse((storage ?? globalThis.sessionStorage).getItem(key) || '[]');
    if (!Array.isArray(records)) return [];
    return records.filter(({ profile, verifier } = {}) => (
      typeof profile?.id === 'string' && profile.id.startsWith('pro-') &&
      profile.role === 'professional' && professionalTypes.includes(profile.professionalType) &&
      typeof profile.fullName === 'string' && typeof profile.email === 'string' &&
      typeof profile.bio === 'string' && profile.activityLevel === '' &&
      verifier?.version === 1 && /^[a-f0-9]{32}$/.test(verifier.salt) && /^[a-f0-9]{64}$/.test(verifier.hash)
    ));
  } catch { return []; }
}

export function professionalProfiles(storage) {
  return readProfessionalAccounts(storage).map(({ profile }) => ({ ...profile }));
}

export function findProfessionalAccount(email, storage) {
  const record = readProfessionalAccounts(storage).find(({ profile }) => profile.email === email.trim().toLowerCase());
  return record ? { fullName: record.profile.fullName, email: record.profile.email, verifier: record.verifier } : null;
}

export async function registerProfessional(values, reservedEmails, storage) {
  const errors = validateRegistration(values);
  if (!professionalTypes.includes(values.professionalType)) errors.professionalType = 'Choose Coach, Nutritionist, or Both.';
  const email = values.email.trim().toLowerCase();
  const duplicate = () => reservedEmails.some((item) => item.toLowerCase() === email) || Boolean(findProfessionalAccount(email, storage));
  if (duplicate()) errors.email = 'An account already uses this email. Please log in instead.';
  if (Object.keys(errors).length) return { ok: false, errors };
  const verifier = await createDemoPasswordVerifier(values.password);
  // Re-check after hashing, before the atomic registry write.
  if (duplicate()) return { ok: false, errors: { email: 'An account already uses this email. Please log in instead.' } };
  const profile = {
    id: `pro-${crypto.randomUUID()}`, fullName: values.fullName.trim(), email,
    role: 'professional', professionalType: values.professionalType,
    memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    bio: (values.bio || '').trim().slice(0, 500), activityLevel: '',
  };
  (storage ?? globalThis.sessionStorage).setItem(key, JSON.stringify([...readProfessionalAccounts(storage), { profile, verifier }]));
  return { ok: true, errors: {}, profile };
}
