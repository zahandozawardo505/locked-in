import { demoProfiles } from './demo-profiles.js';
import { loadDemoProfile } from './profile-editing.js';
import { professionalProfiles } from './professional-accounts.js';

export function isDemoProfessional(session, storage) {
  return [...demoProfiles, ...professionalProfiles(storage)].some((profile) => profile.id === session?.profileId && profile.role === 'professional');
}

const sessionKey = 'locked-in:demo-session';
export const sessionEvent = 'locked-in:session-changed';

// UI permissions come from the demo identity, never an editable name/email.
// A future backend must independently authorize every privileged request.
export function isDemoAdmin(session) {
  return demoProfiles.some((profile) => profile.id === session?.profileId && profile.role === 'admin');
}

// This is a UI-only demo session, not a secure token or backend authorization.
export function getDemoSession(storage) {
  try {
    const store = storage ?? globalThis.sessionStorage;
    const saved = JSON.parse(store.getItem(sessionKey) || 'null');
    const profile = saved && loadDemoProfile(saved.profileId, store);
    return profile ? { profileId: profile.id, fullName: profile.fullName, email: profile.email } : null;
  } catch {
    return null;
  }
}

export function notifySessionChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(sessionEvent));
}

export function startDemoSession(account, storage) {
  const profile = [...demoProfiles, ...professionalProfiles(storage)].find(({ email }) => email === account?.email);
  if (!profile) return false;
  try {
    (storage ?? globalThis.sessionStorage).setItem(sessionKey, JSON.stringify({ profileId: profile.id }));
    notifySessionChanged();
    return true;
  } catch {
    return false;
  }
}

export function endDemoSession(storage) {
  try {
    // Keep profile/fitness edits for later demo logins, but remove the identity.
    (storage ?? globalThis.sessionStorage).removeItem(sessionKey);
    notifySessionChanged();
    return true;
  } catch {
    return false;
  }
}
