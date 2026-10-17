import { useEffect } from 'react';
import useDemoSession from '../hooks/useDemoSession.js';
import { isDemoAdmin } from '../js/pages/demo-session.js';

export default function AdminGate({ children }) {
  const session = useDemoSession();
  useEffect(() => {
    if (!session) window.location.replace('/login');
  }, [session]);

  if (!session) {
    return <main className="container py-5"><p>Please <a href="/login">log in</a> with an admin account.</p></main>;
  }
  if (!isDemoAdmin(session)) {
    return (
      <main className="container py-5">
        <h1>Access denied</h1>
        <p className="text-body-secondary">This page is only available to administrator accounts. Your account does not have admin permissions.</p>
        <a className="btn btn-primary" href="/profile">Back to my profile</a>
      </main>
    );
  }
  return children;
}
