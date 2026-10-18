import { getDemoProfile } from './demo-profiles.js';

export const activityLevels = ['Sedentary', 'Lightly active', 'Moderately active', 'Very active'];

export function validateProfile(values) {
  const errors = {};
  const name = values.fullName.trim();
  const email = values.email.trim();
  if (name.length < 2 || name.length > 100) errors.fullName = 'Enter a name between 2 and 100 characters.';
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address, such as name@example.com.';
  }
  if (values.bio.length > 500) errors.bio = 'Your bio cannot exceed 500 characters.';
  if (values.activityLevel !== '' && !activityLevels.includes(values.activityLevel)) {
    errors.activityLevel = 'Choose an activity level from the list.';
  }
  return errors;
}

function editableDetails(values) {
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    bio: values.bio.trim(),
    activityLevel: values.activityLevel,
  };
}

const storageKey = (id) => `locked-in:demo-profile:${id}`;

export function loadDemoProfile(id, storage) {
  const original = getDemoProfile(id, storage);
  if (!original) return null;
  try {
    const saved = JSON.parse((storage ?? globalThis.sessionStorage).getItem(storageKey(id)) || 'null');
    if (!saved || ['fullName', 'email', 'bio', 'activityLevel'].some((field) => typeof saved[field] !== 'string')) {
      return { ...original };
    }
    if (Object.keys(validateProfile(saved)).length) return { ...original };
    return { ...original, ...editableDetails(saved) };
  } catch {
    // Missing, blocked, or corrupted browser storage never breaks the page.
    return { ...original };
  }
}

export function saveDemoProfile(id, values, storage) {
  if (!getDemoProfile(id, storage) || Object.keys(validateProfile(values)).length) return false;
  try {
    (storage ?? globalThis.sessionStorage).setItem(storageKey(id), JSON.stringify(editableDetails(values)));
    return true;
  } catch {
    return false;
  }
}
