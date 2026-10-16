import { useState } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '../css/variables.css';
import '../css/theme.css';
import '../css/navbar.css';
import useDemoSession from '../hooks/useDemoSession.js';

const navigation = [
  { label: 'Home', href: '/', icon: 'house' },
  { label: 'Coaches', href: '/pages/coaches/index.html', icon: 'person-workspace' },
  { label: 'Nutritionists', href: '/pages/nutritionists/index.html', icon: 'egg-fried' },
  { label: 'Community', href: '/pages/community/posts.html', icon: 'people' },
  { label: 'Exercises', href: '/pages/user/workouts.html', icon: 'activity' },
  { label: 'Tracker', href: '/pages/user/nutrition.html', icon: 'graph-up' },
  {
    label: 'AI Assistant',
    icon: 'robot',
    onClick: () => {
      const win = document.getElementById('ai-chat-window');
      win?.classList.toggle('open');
      if (win?.classList.contains('open')) {
        document.getElementById('ai-chat-input')?.focus();
      }
    },
  },
  { label: 'Admin', href: '/pages/admin/dashboard.html', icon: 'shield-lock' },
];

// Default navigation for all pages. Unimplemented destinations stay disabled.
export default function Navbar() {
  const [expanded, setExpanded] = useState(false);
  const session = useDemoSession();
  const isHome = ['/', '/index.html'].includes(window.location.pathname);
  const isCoaches = window.location.pathname.includes('/pages/coaches');
  const isNutritionists = window.location.pathname.includes('/pages/nutritionists');
  const isCommunity = window.location.pathname.includes('/pages/community');
  const isTracker = window.location.pathname === '/pages/user/nutrition.html';
  const isAdmin = window.location.pathname.includes('/pages/admin');
  const isProfile = ['/pages/user/profile.html', '/pages/user/edit-profile.html'].includes(window.location.pathname);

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
            {navigation.map(({ label, href, icon, onClick }) => {
              const isActive = (label === 'Home' && isHome) || (label === 'Coaches' && isCoaches) || (label === 'Nutritionists' && isNutritionists) || (label === 'Community' && isCommunity) || (label === 'Tracker' && isTracker) || (label === 'Admin' && isAdmin);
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
            <button className="btn btn-outline-secondary btn-sm rounded-circle navbar-notifications" type="button" disabled aria-label="Notifications (coming soon)">
              <i className="bi bi-bell text-light" aria-hidden="true" />
            </button>
            {session ? <>
            {session.email === 'admin@lockedin.com' && (
              <a href="/pages/admin/dashboard.html" className="btn btn-warning btn-sm text-dark fw-bold px-2 py-1 text-nowrap" title="Admin Control Center">
                <i className="bi bi-shield-lock-fill me-1"></i>Admin Panel
              </a>
            )}
            <a className="profile-btn" href="/pages/user/profile.html" title="View my profile" aria-label={`My profile: ${session.fullName}`} aria-current={isProfile ? 'page' : undefined} onClick={() => setExpanded(false)}>
               <i className="bi bi-person-circle fs-5 navbar-profile-icon" aria-hidden="true" />
               <span className="fw-semibold small">Profile</span>
               <span className="d-none d-sm-inline small navbar-account-name">{session.fullName}</span>
            </a>
             </> : <>
             <a className="profile-btn" href="/pages/auth/login.html" title="Log in to view your profile" aria-label="Profile (log in)">
               <i className="bi bi-person-circle fs-5 navbar-profile-icon" aria-hidden="true" />
               <span className="fw-semibold small">Profile</span>
             </a>
            <a className="btn btn-outline-light btn-sm text-nowrap" href="/pages/auth/login.html">Log in</a>
            <a href="/pages/auth/register.html" className="btn btn-success btn-sm fw-semibold px-3 rounded-pill">
              <i className="bi bi-plus-circle me-1" aria-hidden="true" /> Get Started
            </a>
            </>}
          </div>
        </div>
      </div>
    </nav>
  );
}
