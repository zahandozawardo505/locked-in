import { useState } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '../css/variables.css';
import '../css/theme.css';
import '../css/navbar.css';
import useDemoSession from '../hooks/useDemoSession.js';
import { stopImpersonating } from '../js/api/auth.js';
import { canonicalPathname } from '../js/routes.js';
import { getImpersonator, isDemoAdmin, isDemoProfessional } from '../js/pages/demo-session.js';

const navigation = [
  { label: 'Home', href: '/', icon: 'house' },
  { label: 'Coaches', href: '/coaches', icon: 'person-workspace' },
  { label: 'Nutritionists', href: '/nutritionists', icon: 'egg-fried' },
  { label: 'Pro Portal', href: '/professionals/dashboard', icon: 'speedometer2' },
  { label: 'Community', href: '/community/posts', icon: 'people' },
  { label: 'Exercises', href: '/exercises', icon: 'activity' },
  { label: 'Tracker', href: '/tracker', icon: 'graph-up' },
  {
    label: 'AI Assistant',
    icon: 'robot',
    onClick: () => {
      window.dispatchEvent(new Event('locked-in:open-assistant'));
    },
  },
  { label: 'Admin', href: '/admin', icon: 'shield-lock' },
];

// Default navigation for all pages. Unimplemented destinations stay disabled.
export default function Navbar() {
  const [expanded, setExpanded] = useState(false);
  const [returningToAdmin, setReturningToAdmin] = useState(false);
  const session = useDemoSession();
  const impersonator = session ? getImpersonator() : null;
  const canAdmin = isDemoAdmin(session);
  const canProfessional = isDemoProfessional(session);

  async function handleReturnToAdmin() {
    if (returningToAdmin) return;
    setReturningToAdmin(true);
    try {
      await stopImpersonating();
      window.location.assign('/admin/users');
    } catch (error) {
      setReturningToAdmin(false);
      if (typeof window.showToast === 'function') {
        window.showToast(error.detail || 'Could not return to admin session.', 'danger');
      }
    }
  }
  const path = canonicalPathname(window.location.pathname);
  const isHome = path === '/';
  const isCoaches = path.startsWith('/coaches') || path.includes('/pages/coaches');
  const isNutritionists = path.startsWith('/nutritionists') || path.includes('/pages/nutritionists');
  const isProDashboard = path.startsWith('/professionals/dashboard') || path.startsWith('/coaches/dashboard');
  const isCommunity = path.startsWith('/community') || path.includes('/pages/community');
  const isTracker = ['/tracker', '/tracker'].includes(path);
  const isExercises = path.startsWith('/exercises') || /\/pages\/user\/workout/.test(path);
  const isAdmin = path.startsWith('/admin') || path.includes('/pages/admin');
  const isProfile = path.startsWith('/profile') || ['/profile', '/profile/edit'].includes(path);

  return (
    <nav className="navbar navbar-expand-xl navbar-dark fixed-top navbar-locked-in" aria-label="Main navigation">
      <div className="container">
        <a className="navbar-brand d-flex align-items-center gap-2 fw-bold" href="/">
          <i className="bi bi-lightning-charge-fill navbar-brand-icon fs-4" aria-hidden="true" />
          <span>Locked-In</span>
        </a>
        <button
          className="navbar-toggler border-0"
          type="button"
          aria-controls="mainNavbar"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${expanded ? ' show' : ''}`} id="mainNavbar">
          <ul className="navbar-nav mx-auto mb-2 mb-xl-0 gap-1">
            {navigation.filter(({ label }) => (label !== 'Admin' || canAdmin) && (label !== 'Pro Portal' || canProfessional)).map(({ label, href, icon, onClick }) => {
              const isActive = (label === 'Home' && isHome) || (label === 'Coaches' && isCoaches) || (label === 'Nutritionists' && isNutritionists) || (label === 'Pro Portal' && isProDashboard) || (label === 'Community' && isCommunity) || (label === 'Tracker' && isTracker) || (label === 'Exercises' && isExercises) || (label === 'Admin' && isAdmin);
              return (
                <li className="nav-item" key={label}>
                  {href ? (
                    <a
                      className={`nav-link${isActive ? ' active' : ''}`}
                      href={href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        setExpanded(false);
                        if (onClick) onClick();
                      }}
                    >
                      <i className={`bi bi-${icon} me-1`} aria-hidden="true" />{label}
                    </a>
                  ) : onClick ? (
                    <button
                      type="button"
                      className="nav-link btn btn-link text-decoration-none border-0"
                      onClick={() => {
                        setExpanded(false);
                        onClick();
                      }}
                    >
                      <i className={`bi bi-${icon} me-1`} aria-hidden="true" />{label}
                    </button>
                  ) : (
                    <span className="nav-link disabled" aria-disabled="true" title="Coming soon">
                      <i className={`bi bi-${icon} me-1`} aria-hidden="true" />{label}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="d-flex align-items-center gap-2 mt-3 mt-xl-0">
          
            {/* <button className="btn btn-outline-secondary btn-sm rounded-circle navbar-notifications" type="button" disabled aria-label="Notifications (coming soon)">
              <i className="bi bi-bell text-light" aria-hidden="true" />
            </button> */}
            {session ? <>
            {impersonator && (
              <button
                type="button"
                className="btn btn-warning btn-sm fw-semibold"
                title={`Signed in as ${session.fullName} — return to ${impersonator.fullName}`}
                onClick={handleReturnToAdmin}
                disabled={returningToAdmin}
              >
                <i className="bi bi-shield-lock me-1" aria-hidden="true" />
                {returningToAdmin ? 'Returning…' : 'Return to admin'}
              </button>
            )}
            <a className="profile-btn" href="/profile" title="View my profile" aria-label={`My profile: ${session.fullName}`} aria-current={isProfile ? 'page' : undefined} onClick={() => setExpanded(false)}>
               {session.profilePicture ? <img src={session.profilePicture} alt="" width={28} height={28} className="rounded-circle object-fit-cover flex-shrink-0" /> : <i className="bi bi-person-circle fs-5 navbar-profile-icon" aria-hidden="true" />}
               <span className="d-none d-sm-inline small navbar-account-name">{session.fullName}</span>
            </a>
              </> : (
               <a className="profile-btn account-flip" href="/register" title="Create your account" aria-label="Profile — get started" onClick={() => setExpanded(false)}>
                <span className="account-flip-inner" aria-hidden="true">
                  <span className="account-flip-face account-flip-front">
                    <i className="bi bi-person-circle fs-5 navbar-profile-icon" aria-hidden="true" />
                    <span className="fw-semibold small">Profile</span>
                  </span>
                  <span className="account-flip-face account-flip-back">
                    <i className="bi bi-plus-circle fs-5 navbar-profile-icon" aria-hidden="true" />
                    <span className="fw-semibold small">Get started</span>
                  </span>
                </span>
              </a>
             )}
          </div>
        </div>
      </div>
    </nav>
  );
}
