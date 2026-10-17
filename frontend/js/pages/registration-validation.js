export const initialRegistrationValues = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export function passwordValidationError(password) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) return 'Use between 8 and 128 characters.';
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return 'Include at least one letter and one number.';
  if (/\s/.test(password)) return 'Your password cannot contain spaces.';
  return undefined;
}

// Client-side feedback only. A future backend must validate independently.
export function validateRegistration(values) {
  const errors = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim();

  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'Enter a name between 2 and 100 characters.';
  }

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address, such as name@example.com.';
  }

  const passwordError = passwordValidationError(values.password);
  if (passwordError) errors.password = passwordError;

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
