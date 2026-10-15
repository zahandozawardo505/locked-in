export const initialRegistrationValues = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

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

  if (values.password.length < 8 || values.password.length > 128) {
    errors.password = 'Use between 8 and 128 characters.';
  } else if (!/[a-zA-Z]/.test(values.password) || !/[0-9]/.test(values.password)) {
    errors.password = 'Include at least one letter and one number.';
  } else if (/\s/.test(values.password)) {
    errors.password = 'Your password cannot contain spaces.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
