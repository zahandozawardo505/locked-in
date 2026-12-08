import { lazy, Suspense, useLayoutEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Announcement from './components/Announcement.jsx';
import Assistant from './components/Assistant.jsx';
import SyncStatus from './components/SyncStatus.jsx';
import AdminGate from './components/AdminGate.jsx';
import ProfessionalGate from './components/ProfessionalGate.jsx';
import initializeShared from './js/main.js';
import { canonicalPathname, isAdminRoute, isProfessionalRoute } from './js/routes.js';

// One React application and one layout. Old HTML URLs remain compatible.
const pages = [
  ['/', '/index.html', 'Home', () => import('./pages/public/home.jsx')],
  ['/login', '/pages/auth/login.html', 'Log in', () => import('./pages/auth/login.jsx')],
  ['/register', '/pages/auth/register.html', 'Register', () => import('./pages/auth/register.jsx')],
  ['/profile', '/pages/user/profile.html', 'Profile', () => import('./pages/user/profile.jsx')],
  ['/profile/edit', '/pages/user/edit-profile.html', 'Edit profile', () => import('./pages/user/edit-profile.jsx')],
  ['/coaches', '/pages/coaches/index.html', 'Coaches', () => import('./pages/coaches/index.jsx')],
  ['/nutritionists', '/pages/nutritionists/index.html', 'Nutritionists', () => import('./pages/nutritionists/index.jsx')],
  ['/community', '/pages/community/index.html', 'Community', () => import('./pages/community/index.jsx')],
  ['/community/posts', '/pages/community/posts.html', 'Community posts', () => import('./pages/community/posts.jsx')],
  ['/tracker', '/pages/user/nutrition.html', 'Nutrition tracker', () => import('./pages/user/nutrition.jsx')],
  ['/exercises', '/pages/user/workouts.html', 'Exercises', () => import('./pages/user/workouts.jsx')],
  ['/exercises/details', '/pages/user/workout-details.html', 'Workout details', () => import('./pages/user/workout-details.jsx')],
  ['/exercises/session', '/pages/user/workout-session.html', 'Workout session', () => import('./pages/user/workout-session.jsx')],
  ['/admin', '/pages/admin/dashboard.html', 'Admin dashboard', () => import('./pages/admin/dashboard.jsx')],
  ['/admin/users', '/pages/admin/users.html', 'Admin users', () => import('./pages/admin/users.jsx')],
  ['/admin/applications', '/pages/admin/applications.html', 'Admin applications', () => import('./pages/admin/applications.jsx')],
  ['/admin/reports', '/pages/admin/reports.html', 'Admin reports', () => import('./pages/admin/reports.jsx')],
  ['/about', '/pages/public/about.html', 'About', () => import('./pages/public/about.jsx')],
  ['/professionals/apply', '/pages/professionals/apply.html', 'Coach & Nutritionist Sign Up', () => import('./pages/professionals/apply.jsx')],
  ['/coaches/apply', '/pages/coaches/apply.html', 'Coach & Nutritionist Sign Up', () => import('./pages/professionals/apply.jsx')],
  ['/professionals/dashboard', '/pages/professionals/dashboard.html', 'Specialist Dashboard', () => import('./pages/professionals/dashboard.jsx')],
  ['/coaches/dashboard', '/pages/coaches/dashboard.html', 'Specialist Dashboard', () => import('./pages/professionals/dashboard.jsx')],
  ['/coach/dashboard', '/pages/coach/dashboard.html', 'Specialist Dashboard', () => import('./pages/professionals/dashboard.jsx')],
  ['/professionals/details', '/pages/professionals/details.html', 'Professional details', () => import('./pages/professionals/details.jsx')],
  ['/messages', '/pages/user/messages.html', 'Messages', () => import('./pages/user/messages.jsx')],
  ['/coaching', '/pages/user/coaching.html', 'Coaching', () => import('./pages/user/coaching.jsx')],
].map(([path, alias, title, load]) => ({ path, alias, title, Component: lazy(load) }));

export default function App({ connection = 'signed-out' }) {
  const pathname = canonicalPathname(window.location.pathname);
  const page = pages.find(({ path, alias }) => path === pathname || alias === pathname);
  const Page = page?.Component;
  useLayoutEffect(() => {
    document.title = `${page?.title || 'Page not found'} | Locked-In`;
    initializeShared();
  }, []);

  return (
    <div className="site-layout">
      <div className="ambient-light" aria-hidden="true"><span /><span /><span /></div>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Announcement />
      <Navbar />
      <div className="site-content" id="main-content" tabIndex={-1}>
        <Suspense fallback={<main className="container py-5" role="status">Loading page…</main>}>
          {Page ? (isAdminRoute(pathname) ? <AdminGate><Page /></AdminGate> : isProfessionalRoute(pathname) ? <ProfessionalGate><Page /></ProfessionalGate> : <Page />) : <main className="container py-5"><h1>Page not found</h1><a href="/">Return home</a></main>}
        </Suspense>
      </div>
      <footer className="site-footer"><div className="container d-flex justify-content-between flex-wrap gap-2"><span>Locked-In · Fitness, coaching & nutrition</span><span>Fitness, nutrition &amp; coaching tracker</span></div></footer>
      <Assistant />
      <SyncStatus connection={connection} />
    </div>
  );
}
