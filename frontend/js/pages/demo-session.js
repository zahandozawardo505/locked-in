// The signed-in user, as cached from the Django session (see js/api/sync.js).
// The server enforces every permission; these checks only decide what the UI shows.
import { readSession, sessionEvent } from '../api/sync.js';

export { sessionEvent };

export function getDemoSession(storage) {
  const saved = readSession(storage ?? globalThis.sessionStorage);
  if (!saved) return null;
  const { id, fullName, email, role, professionalType, profilePicture } = saved.profile;
  return { profileId: id, fullName, email, role: role || 'member', professionalType, ...(profilePicture ? { profilePicture } : {}) };
}

export function getImpersonator(storage) {
  const saved = readSession(storage ?? globalThis.sessionStorage);
  if (!saved?.impersonator?.id) return null;
  return { id: String(saved.impersonator.id), fullName: String(saved.impersonator.fullName || 'Admin') };
}

export function isDemoAdmin(session) {
  return session?.role === 'admin';
}

export function isDemoProfessional(session) {
  return session?.role === 'professional';
}

export function notifySessionChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(sessionEvent));
}
