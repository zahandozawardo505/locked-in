import { passwordValidationError } from './registration-validation.js';

// Client-side feedback only; the server checks the current password and rules again.
export const emptyPasswordChange = { currentPassword: '', newPassword: '', confirmPassword: '' };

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
