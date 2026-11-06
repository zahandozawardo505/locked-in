import { useState } from 'react';
import { logout as logoutRequest } from '../js/api/auth.js';

export default function LogoutButton({ className = 'btn btn-outline-danger', label = 'Log out' }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    try {
      await logoutRequest();
      window.location.replace('/login');
    } catch (failure) {
      // The local copy is cleared either way; the server session may still be open.
      setError(`${failure.detail} You are signed out on this device.`);
      setBusy(false);
    }
  }
  return (
    <div>
      <button className={className} type="button" onClick={logout} disabled={busy}><i className="bi bi-box-arrow-right me-1" aria-hidden="true" />{busy ? 'Logging out…' : label}</button>
      {error && <p className="small text-danger mt-2 mb-0" role="alert">{error}</p>}
    </div>
  );
}
