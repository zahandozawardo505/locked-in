# FitHub

FitHub is a comprehensive fitness and coaching platform connecting users with fitness professionals and intelligent health tracking.

## Technology Stack

- **Frontend:** React, JavaScript, Vite, and Bootstrap
- **Backend:** Python and Django

## Status

The existing homepage and basic React/Bootstrap Registration, Login, User Profile,
and Edit Profile pages are available.
Both account pages are frontend-only demos: they validate input without creating an
account, signing in, sending requests, or storing personal details or passwords.

## Run the frontend

```sh
npm run dev
```

Open `http://localhost:3000/pages/auth/register.html`, or click **Get Started** on
the homepage. If dependencies are missing, first run `npm run install:all`.

Open `http://localhost:3000/pages/auth/login.html` for Login. Registration and
Login also link to each other.

Registration includes required-field checks, name and email validation, password
rules, matching password confirmation, visibility toggles, and a demo success state.
Styling uses Bootstrap defaults so it can be customized later.

## Default navbar

All pages use a shared dark theme in `frontend/css/theme.css`, loaded by Navbar.
New HTML entry pages should set `data-bs-theme="dark"` on `<html>` so Bootstrap
forms, tables, alerts, and other components also use dark mode. Dashboard-specific
surfaces and chart colors live in `frontend/css/pages/profile-dashboard.css`.

Home, Registration, Login, Profile, and Edit Profile share `frontend/components/Navbar.jsx`, with styles
in `frontend/css/navbar.css`. Import and render `<Navbar />` on future React pages
to use the default navigation (the page must also load Bootstrap CSS).
The mobile menu is controlled by React. Homepage section links work from all pages;
destinations that have not been implemented yet are disabled.

## User Profile

Log in with a test account at `http://localhost:3000/pages/auth/login.html`.
Login opens that account’s `pages/user/profile.html`; the navbar’s account-name link
also opens it. Logged-out visitors to Profile or Edit Profile return to Login.
Profile is an integrated, responsive fitness dashboard with:

The left-side menu switches between Overview, Fitness Goals, Measurements, Weight
History, and Settings, displaying only the selected section. Selection is included
in the URL hash, survives refresh, and supports browser Back/Forward. The menu
supports arrow keys and Home/End. Unsaved form drafts remain intact when switching
sections; hidden sections are not displayed or exposed to assistive technology.

- Personal details and an Edit Profile link in the sidebar.
- Overview cards for latest weight, all-time weight change, achieved goals, and measurement logs.
- Weight and measurement line charts, goal-completion bars, and all-time/30-day/90-day filters.
- Add/edit/delete goals, dated body measurements, and weight-history records.
- Preferences for kg/lb weight units, history sort order, and sidebar bio visibility.

Charts use lightweight SVG (no external chart service), a time-based horizontal axis,
and a clearly labelled zoomed vertical axis. Exact values remain available in the
history tables. Weight-change direction is not classified as good or bad; this is a
tracking tool, not medical advice. Goal progress is entered manually.

New fitness data starts empty. Use **Settings → Load sample fitness data** to see
fictional charts. Sample loading and clearing fitness data both ask for confirmation;
they do not change profile details or login credentials.

All fitness records and preferences use per-user `sessionStorage`, survive refresh
within the tab session, and are not backed by a database. Use fictional details only.
Weight is stored in kg and converted for input/display; body measurements stay in cm.
Entries validate date, numeric bounds, optional notes, and duplicate dates (one weight
entry and one measurement entry per day). A blocked/full browser store shows an error
instead of claiming success. The maximum is 1,000 records per list.

Log out and use a different test account to switch between Alex, Sara, and Omar.
Sara has empty optional profile details to demonstrate empty states. Public sample
data lives in `frontend/js/pages/demo-profiles.js`. Profile and Edit Profile use the
current demo session’s identity, not a URL `id` parameter or a sample-user selector.
Changing a URL does not switch the displayed account, but this frontend check is
not secure authorization; a real backend must enforce ownership later.

The shared navbar shows the current account name and **Log out**. Profile also has
a **Log out / Switch account** button at the bottom. Logout removes the demo identity
and returns to Login. Saved per-user edits remain in this tab for the next demo login.

## Edit Profile

Click **Edit profile** on Profile, or open
`http://localhost:3000/pages/user/edit-profile.html` after logging in. Edit name,
email, bio, and activity level with inline validation.
Name and email are required; bio and activity level are optional. Bio is limited to
500 characters. **Reset unsaved changes** restores the last saved details; Cancel
asks before discarding unsaved changes.

Saved edits use `sessionStorage` for this browser tab only, survive refresh and page
navigation, and end with the tab session. Use fictional details only. There is no
backend, and profile edits do not modify test login accounts or passwords. Blocked
storage shows a save error rather than a success message. Member-since and sample
identity are not editable. Fitness tracking and dashboard settings are integrated
into Profile rather than separate pages.

## Demo login accounts

Login includes email validation, a required password (up to 128 characters), a
password visibility toggle, and a mock credential check against public test accounts
in `frontend/js/pages/demo-accounts.js`. Incorrect credentials show an error.
Registration does not add accounts to this list yet. Test accounts are also displayed
on the Login page:

| Email | Password |
| --- | --- |
| alex@example.com | Fitness123 |
| sara@example.com | Workout123 |
| omar@example.com | Healthy123 |

These passwords are public demo data, not secure authentication. Never put real
credentials in frontend code. `frontend/js/pages/demo-session.js` stores only a
sample profile ID in `sessionStorage`, never the entered password. The demo identity
survives refresh within the tab session and ends on logout or when the tab session
ends. Blocked storage shows an error. This is a UI-only demonstration, not a secure
token, real authentication, or backend authorization.
Login does not enforce registration password complexity rules. Real authentication,
sessions, and password recovery are intentionally not implemented yet.

```sh
npm --prefix frontend run test:registration
npm --prefix frontend run test:login
npm --prefix frontend run test:profile
npm --prefix frontend test
npm run build
```

The requested account and fitness frontend features are available. Real authentication,
database persistence, backend authorization, and server-side validation are still pending.
