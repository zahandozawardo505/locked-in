import { useEffect } from 'react';

export default function DemoAccountGate({ session, children }) {
  useEffect(() => {
    if (!session) window.location.replace('/login');
  }, [session]);
  return session ? children : <main className="container py-5"><p>Please <a href="/login">log in</a> to open your demo profile.</p></main>;
}
