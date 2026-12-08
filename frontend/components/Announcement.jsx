import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { api } from '../js/api/client.js';
import { SITE_SETTINGS_KEY } from '../js/api/sync.js';

const DISMISSED_KEY = 'locked-in:announcement-dismissed';
const ALLOWED_TYPES = new Set(['primary', 'warning', 'danger', 'info']);

function signatureOf(item) {
  if (!item?.text) return '';
  const type = ALLOWED_TYPES.has(item.type) ? item.type : 'primary';
  return `${type}:${item.text}`;
}

function readInitialAnnouncement() {
  try {
    const raw = globalThis.sessionStorage?.getItem(SITE_SETTINGS_KEY);
    return raw ? JSON.parse(raw)?.announcement ?? null : null;
  } catch {
    return null;
  }
}

function isDismissedInSession(item) {
  try {
    const sig = signatureOf(item);
    return Boolean(sig && globalThis.sessionStorage?.getItem(DISMISSED_KEY) === sig);
  } catch {
    return false;
  }
}

// The banner text, color theme, and switch are stored on the server (SiteSettings) and edited in the admin dashboard.
export default function Announcement() {
  const [announcement, setAnnouncement] = useState(readInitialAnnouncement);
  const [dismissed, setDismissed] = useState(() => isDismissedInSession(readInitialAnnouncement()));
  const bar = useRef(null);
  const bannerType = ALLOWED_TYPES.has(announcement?.type) ? announcement.type : 'primary';
  const visible = Boolean(!dismissed && announcement?.enabled && announcement?.text);

  useEffect(() => {
    let active = true;
    let reloadTimer = null;

    const applyAnnouncement = (next, resetDismiss = false) => {
      if (!active || !next) return;
      if (resetDismiss) {
        try { globalThis.sessionStorage?.removeItem(DISMISSED_KEY); } catch { /* ignore */ }
      }
      setAnnouncement(next);
      setDismissed(resetDismiss ? false : isDismissedInSession(next));
    };

    const load = (resetDismiss = false) => api('/site/settings/')
      .then((settings) => applyAnnouncement(settings?.announcement, resetDismiss))
      .catch(() => {});

    load(false);

    // Update immediately when an admin saves settings, then confirm from server once flushed.
    const onAdminSave = (event) => {
      const updated = event?.detail?.settings?.announcement;
      if (updated) applyAnnouncement(updated, true);
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => load(false), 700);
    };

    window.addEventListener('lockedin:admin-store-updated', onAdminSave);
    return () => {
      active = false;
      clearTimeout(reloadTimer);
      window.removeEventListener('lockedin:admin-store-updated', onAdminSave);
    };
  }, []);

  useLayoutEffect(() => {
    const update = () => {
      const height = visible && bar.current ? bar.current.offsetHeight : 0;
      document.documentElement.style.setProperty('--announcement-height', `${height}px`);
    };
    update();
    if (!visible || !bar.current || typeof ResizeObserver === 'undefined') {
      return () => { document.documentElement.style.setProperty('--announcement-height', '0px'); };
    }
    const observer = new ResizeObserver(update);
    observer.observe(bar.current);
    return () => {
      observer.disconnect();
      document.documentElement.style.setProperty('--announcement-height', '0px');
    };
  }, [visible, announcement?.text, bannerType]);

  const handleDismiss = () => {
    try {
      const sig = signatureOf(announcement);
      if (sig) globalThis.sessionStorage?.setItem(DISMISSED_KEY, sig);
    } catch {
      // Ignore storage failures
    }
    setDismissed(true);
  };

  if (!visible) return null;

  return (
    <div className={`site-announcement site-announcement--${bannerType}`} ref={bar} role="status">
      <i className="bi bi-megaphone-fill" aria-hidden="true" />
      <span className="site-announcement-text">{announcement.text}</span>
      <button
        type="button"
        className="site-announcement-close"
        aria-label="Dismiss announcement"
        onClick={handleDismiss}
      >
        <i className="bi bi-x-lg" aria-hidden="true" />
      </button>
    </div>
  );
}
