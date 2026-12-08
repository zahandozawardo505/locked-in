import { useEffect } from 'react';
import useDemoSession from '../hooks/useDemoSession.js';
import { isDemoProfessional } from '../js/pages/demo-session.js';

export default function ProfessionalGate({ children }) {
  const session = useDemoSession();
  useEffect(() => { if (!session) window.location.replace('/login'); }, [session]);
  if (!session) return <main className="container py-5"><p>Please log in to access the Pro Portal.</p></main>;
  if (!isDemoProfessional(session)) return <main className="container py-5"><h1>Access denied</h1><p>The Pro Portal is only available to professional accounts (coach, nutritionist, or both).</p><a href="/profile">Back to my profile</a></main>;
  return children;
}
