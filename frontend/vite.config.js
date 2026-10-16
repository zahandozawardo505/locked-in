import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        register: fileURLToPath(new URL('./pages/auth/register.html', import.meta.url)),
        login: fileURLToPath(new URL('./pages/auth/login.html', import.meta.url)),
        profile: fileURLToPath(new URL('./pages/user/profile.html', import.meta.url)),
        editProfile: fileURLToPath(new URL('./pages/user/edit-profile.html', import.meta.url)),
        nutrition: fileURLToPath(new URL('./pages/user/nutrition.html', import.meta.url)),
        coaches: fileURLToPath(new URL('./pages/coaches/index.html', import.meta.url)),
        nutritionists: fileURLToPath(new URL('./pages/nutritionists/index.html', import.meta.url)),
        community: fileURLToPath(new URL('./pages/community/index.html', import.meta.url)),
        communityPosts: fileURLToPath(new URL('./pages/community/posts.html', import.meta.url)),
        adminDashboard: fileURLToPath(new URL('./pages/admin/dashboard.html', import.meta.url)),
        adminUsers: fileURLToPath(new URL('./pages/admin/users.html', import.meta.url)),
        adminApplications: fileURLToPath(new URL('./pages/admin/applications.html', import.meta.url)),
        adminReports: fileURLToPath(new URL('./pages/admin/reports.html', import.meta.url)),
      },
    },
  },
  server: {
    port: 3000,
  },
});
