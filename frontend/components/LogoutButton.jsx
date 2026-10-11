import { useState } from 'react';
import { endDemoSession } from '../js/pages/demo-session.js';

export default function LogoutButton({ className = 'btn btn-outline-danger', label = 'Log out' }) {
  const [error, setError] = useState('');
  function logout() {
    if (!endDemoSession()) {
      setError('Could not clear the demo session. Please close this browser tab to end it.');
      return;
    }
    window.location.replace('/pages/auth/login.html');
  }
  return (
    <div>
      <button className={className} type="button" onClick={logout}><i className="bi bi-box-arrow-right me-1" aria-hidden="true" />{label}</button>
      {error && <p className="small text-danger mt-2 mb-0" role="alert">{error}</p>}
    </div>
  );
}
