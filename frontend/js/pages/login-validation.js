export const initialLoginValues = {
  email: '',
  password: '',
};

// This checks form input only, not account existence or credentials.
export function validateLogin(values) {
  const errors = {};
  const email = values.email.trim();

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address, such as name@example.com.';
  }

  // Login does not enforce new-password complexity rules.
  if (!values.password.trim()) {
    errors.password = 'Enter your password.';
  } else if (values.password.length > 128) {
    errors.password = 'Your password cannot exceed 128 characters.';
  }

  return errors;
}
