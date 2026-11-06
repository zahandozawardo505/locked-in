import { useEffect, useState } from 'react';
import { syncErrorEvent } from '../js/api/sync.js';

// Tells the user when the server could not be reached or a save failed.
export default function SyncStatus({ connection }) {
  const [message, setMessage] = useState(connection === 'offline'
    ? 'Could not reach the Locked-In server. You are seeing saved data, and new changes may not be stored.'
    : '');
  useEffect(() => {
    const show = (event) => setMessage(`Not saved: ${event.detail?.message || 'the server did not accept your change.'}`);
    window.addEventListener(syncErrorEvent, show);
    return () => window.removeEventListener(syncErrorEvent, show);
  }, []);
  if (!message) return null;
  return (
    <div className="sync-status alert alert-warning d-flex align-items-start gap-2 shadow" role="alert">
      <i className="bi bi-cloud-slash" aria-hidden="true" />
      <span className="flex-grow-1">{message}</span>
      <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setMessage('')} />
    </div>
  );
}
