import { useEffect, useState } from 'react';
import { getDemoSession, sessionEvent } from '../js/pages/demo-session.js';

export default function useDemoSession() {
  const [session, setSession] = useState(getDemoSession);
  useEffect(() => {
    const refresh = () => setSession(getDemoSession());
    window.addEventListener(sessionEvent, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener(sessionEvent, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return session;
}
