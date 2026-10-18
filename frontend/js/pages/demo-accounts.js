import { verifyDemoPassword } from './demo-passwords.js';
import { findProfessionalAccount } from './professional-accounts.js';

// Public test credentials only. Never use real passwords here.
// Replace this mock check with a backend authentication request in the future.
export const demoAccounts = [
  { fullName: 'Alex Smith', email: 'alex@example.com', password: 'Fitness123' },
  { fullName: 'Sara Ahmed', email: 'sara@example.com', password: 'Workout123' },
  { fullName: 'Omar Hassan', email: 'omar@example.com', password: 'Healthy123' },
  { fullName: 'Nina Rossi (Admin)', email: 'admin@lockedin.com', password: 'Admin123' },
  { fullName: 'Marcus Reid (Professional)', email: 'pro@lockedin.com', password: 'Pro12345' },
];

export async function authenticateDemoAccount({ email, password }, storage) {
  const normalizedEmail = email.trim().toLowerCase();
  const account = demoAccounts.find((candidate) => (
    candidate.email === normalizedEmail
  )) || findProfessionalAccount(normalizedEmail, storage);

  // Return only public profile data, not the password.
  return account && await verifyDemoPassword(account, password, storage) ? { fullName: account.fullName, email: account.email } : null;
}
