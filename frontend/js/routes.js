export const legacyRoutes = {
  '/index.html': '/',
  '/pages/auth/login.html': '/login',
  '/pages/auth/register.html': '/register',
  '/pages/user/profile.html': '/profile',
  '/pages/user/edit-profile.html': '/profile/edit',
  '/pages/coaches/index.html': '/coaches',
  '/pages/nutritionists/index.html': '/nutritionists',
  '/pages/community/index.html': '/community',
  '/pages/community/posts.html': '/community/posts',
  '/pages/user/workouts.html': '/exercises',
  '/pages/user/workout-details.html': '/exercises/details',
  '/pages/user/workout-session.html': '/exercises/session',
  '/pages/user/nutrition.html': '/tracker',
  '/pages/admin/dashboard.html': '/admin',
  '/pages/admin/users.html': '/admin/users',
  '/pages/admin/applications.html': '/admin/applications',
  '/pages/admin/reports.html': '/admin/reports',
  '/pages/professionals/apply.html': '/professionals/apply',
  '/coaches/apply': '/professionals/apply',
  '/pages/professionals/dashboard.html': '/professionals/dashboard',
  '/coaches/dashboard': '/professionals/dashboard',
  '/coach/dashboard': '/professionals/dashboard',
  '/pages/coaches/dashboard.html': '/professionals/dashboard',
  '/pages/coach/dashboard.html': '/professionals/dashboard',
  '/pages/user/dashboard.html': '/profile',
  '/pages/user/goals.html': '/profile',
  '/pages/user/progress.html': '/profile',
};

export function canonicalPathname(pathname) {
  const path = pathname.replace(/\/$/, '') || '/';
  return legacyRoutes[path] || path;
}

export function isAdminRoute(pathname) {
  const path = canonicalPathname(pathname);
  return path === '/admin' || path.startsWith('/admin/');
}

export function isProfessionalRoute(pathname) {
  const path = canonicalPathname(pathname);
  return path === '/professionals/dashboard' || path.startsWith('/professionals/dashboard/');
}
