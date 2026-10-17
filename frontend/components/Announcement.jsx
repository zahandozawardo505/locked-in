import { useEffect, useLayoutEffect, useRef, useState } from 'react';

function readAnnouncement() {
  try {
    return JSON.parse(localStorage.getItem('lockedin_admin_store_v1') || 'null')?.settings?.announcement || null;
  } catch {
    return null;
  }
}

export default function Announcement() {
  const [announcement, setAnnouncement] = useState(readAnnouncement);
  const [dismissed, setDismissed] = useState(false);
  const bar = useRef(null);
  const visible = !dismissed && announcement?.enabled && announcement?.text;
  useEffect(() => {
    const update = () => { setAnnouncement(readAnnouncement()); setDismissed(false); };
    window.addEventListener('lockedin:admin-store-updated', update);
    return () => window.removeEventListener('lockedin:admin-store-updated', update);
  }, []);
  useLayoutEffect(() => {
    const update = () => document.documentElement.style.setProperty('--announcement-height', `${bar.current?.offsetHeight || 0}px`);
    update();
    const observer = new ResizeObserver(update);
    if (bar.current) observer.observe(bar.current);
    return () => { observer.disconnect(); document.documentElement.style.setProperty('--announcement-height', '0px'); };
  }, [visible, announcement]);
  if (!visible) return null;
  return <div className="site-announcement" ref={bar} role="status"><i className="bi bi-megaphone" aria-hidden="true" /><span>{announcement.text}</span><button type="button" className="btn-close ms-2" aria-label="Dismiss announcement" onClick={() => setDismissed(true)} /></div>;
}
