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

Home, Registration, Login, Profile, and Edit Profile share `frontend/components/Navbar.jsx`, with styles
in `frontend/css/navbar.css`. Import and render `<Navbar />` on future React pages
to use the default navigation (the page must also load Bootstrap CSS).
The mobile menu is controlled by React. Homepage section links work from all pages;
destinations that have not been implemented yet are disabled.

## User Profile

Open `http://localhost:3000/pages/user/profile.html`, or click **Profile** in the
shared navbar. This read-only page displays public sample details and placeholder
sections for fitness goals, measurements, and progress history.

Use the test-user selector to preview Alex, Sara, or Omar. Sara has empty optional
details to demonstrate the empty states. Sample data lives in
`frontend/js/pages/demo-profiles.js` and contains no passwords. Selection is local
to the preview and is not connected to a login session. The selected sample user is
included in the page URL so returning from Edit Profile preserves the selection.

## Edit Profile

Click **Edit profile** on Profile, or open
`http://localhost:3000/pages/user/edit-profile.html?id=alex` (also supports `sara`
and `omar`). Edit name, email, bio, and activity level with inline validation.
Name and email are required; bio and activity level are optional. Bio is limited to
500 characters. **Reset unsaved changes** restores the last saved details; Cancel
asks before discarding unsaved changes.

Saved edits use `sessionStorage` for this browser tab only, survive refresh and page
navigation, and end with the tab session. Use fictional details only. There is no
backend, and profile edits do not modify test login accounts or passwords. Blocked
storage shows a save error rather than a success message. Member-since and sample
identity are not editable. Fitness goals and measurements remain separate future pages.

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
credentials in frontend code. The demo login state exists only in memory and resets
on refresh; **Log out (demo)** resets the form.
Login does not enforce registration password complexity rules. Real authentication,
sessions, and password recovery are intentionally not implemented yet.

```sh
npm --prefix frontend run test:registration
npm --prefix frontend run test:login
npm --prefix frontend run test:profile
npm run build
```

Pages are being implemented one at a time. The remaining account and fitness
features are not implemented yet.
