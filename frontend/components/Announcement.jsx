import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { api } from '../js/api/client.js';

// The banner text and switch are stored on the server (SiteSettings) and edited in the admin dashboard.
export default function Announcement() {
  const [announcement, setAnnouncement] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const bar = useRef(null);
  const visible = !dismissed && announcement?.enabled && announcement?.text;
  useEffect(() => {
    let active = true;
    const load = () => api('/site/settings/')
      .then((settings) => { if (active) { setAnnouncement(settings.announcement); setDismissed(false); } })
      .catch(() => {});
    load();
    // After an admin saves, the server copy changes a moment later.
    const reload = () => setTimeout(load, 1200);
    window.addEventListener('lockedin:admin-store-updated', reload);
    return () => { active = false; window.removeEventListener('lockedin:admin-store-updated', reload); };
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
