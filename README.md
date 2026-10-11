# FitHub

FitHub is a comprehensive fitness and coaching platform connecting users with fitness professionals and intelligent health tracking.

## Technology Stack

- **Frontend:** React, JavaScript, Vite, and Bootstrap
- **Backend:** Python and Django

## Status

The existing homepage and a basic React/Bootstrap Registration page are available.
Registration is a frontend-only demo: it validates input without creating an account,
signing in, sending requests, or storing personal details or passwords.

## Run the frontend

```sh
npm run dev
```

Open `http://localhost:3000/pages/auth/register.html`, or click **Get Started** on
the homepage. If dependencies are missing, first run `npm run install:all`.

Registration includes required-field checks, name and email validation, password
rules, matching password confirmation, visibility toggles, and a demo success state.
Styling uses Bootstrap defaults so it can be customized later.

```sh
npm --prefix frontend run test:registration
npm run build
```

Pages are being implemented one at a time. Login and the remaining account and
fitness features are not implemented yet.
