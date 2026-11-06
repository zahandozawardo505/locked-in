# Locked-In

Locked-In is a fitness and coaching platform connecting users with fitness professionals and intelligent health tracking.

## Technology Stack

- **Frontend:** React, JavaScript, Vite, and Bootstrap
- **Backend:** Python and Django (planned)

## Repository layout

| Path | Contents |
| --- | --- |
| `frontend/` | The React + Vite web app (all current functionality) |
| `backend/` | Django project skeleton — apps exist but are not implemented yet |
| `docs/srs/` | Software Requirements Specification documents and the scripts that generate them |

## Status

All website pages render as React JSX through a single application entry.
Home, account pages, coaches, nutritionists, community, exercises/workout sessions,
nutrition tracking, and admin pages share the same navigation and simple dark style.
The application is currently a frontend demo: data is kept in the browser's
`sessionStorage` and the Django backend is not wired up yet.

## Run the frontend

The repository is an npm workspace, so install once from the root:

```sh
npm install
npm run dev
```

Open `http://localhost:3000/register`, or click **Get Started** on
the homepage.

Open `http://localhost:3000/login` for Login. Registration and
Login also link to each other.

Registration includes required-field checks, name and email validation, password
rules, matching password confirmation, visibility toggles, and a demo success state.
Styling uses Bootstrap defaults so it can be customized later.

## React structure and shared layout

- `frontend/index.html` is the only HTML source file. It is Vite's required root
  shell, not a website page; all page markup is in `frontend/pages/**/*.jsx`.
- `frontend/main.jsx` loads React, local Bootstrap/icons, and shared styles once.
- `frontend/App.jsx` selects the page and renders the shared navbar, announcement,
  footer, and assistant widget. **Do not add another navbar inside a page.**
- `frontend/components/Navbar.jsx` contains the current navigation: Home, Coaches,
  Nutritionists, Community, Exercises, Tracker, AI Assistant, Admin, and account controls.
- `frontend/css/site.css` controls the common palette, typography, spacing, and
  component appearance. `theme.css` integrates Bootstrap dark mode; `navbar.css`
  owns navigation layout. Page-specific styles are scoped to their page wrapper
  and retain layout/filter/modal rules without overriding other pages or the navbar.

Add a JSX component and register it in `App.jsx` for a new page. Do not create a
new HTML entry or copy navigation. Existing feature controllers in `js/pages/`
remain JavaScript modules and are initialized by their React page's mount effect,
instead of waiting for `DOMContentLoaded`. Full-document link navigation is retained
for these controllers so document listeners and workout timers cannot accumulate
across route changes. This migration converts page markup to actual JSX, not raw
HTML injected with `dangerouslySetInnerHTML`.

### Main URLs

`/`, `/login`, `/register`, `/profile`, `/profile/edit`, `/coaches`, `/nutritionists`,
`/community`, `/community/posts`, `/exercises`, `/exercises/details?id=push-day`,
`/exercises/session?id=push-day`, `/tracker`, `/admin`, `/admin/users`,
`/admin/applications`, and `/admin/reports`.

Old `/pages/.../*.html` URLs remain compatible through the React route table;
there are no separate HTML page files. Production hosting must rewrite unknown
page paths to `/index.html` (Vite's dev and preview servers already do this).
Existing local images are emitted to the production build by Vite's static-image
plugin, preserving their `/assets/...` URLs without external CDNs.

## User Profile

Log in with a test account at `http://localhost:3000/login`.
Login opens that account’s `/profile`; the navbar’s account-name link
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

Built-in test accounts start with distinct fictional goals, five weight entries,
and three measurement logs. These are initialized only when no saved fitness data
exists, so existing edits and deliberately cleared histories are preserved. Newly
registered accounts start empty. Use **Settings → Load sample fitness data** to see
additional fictional charts. Sample loading and clearing fitness data both ask for confirmation;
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

The shared navbar shows the current account name and Profile link, without a logout
button. Profile has a **Log out / Switch account** button at the bottom. Logout removes the demo identity
and returns to Login. Saved per-user edits remain in this tab for the next demo login.

## Edit Profile

Click **Edit profile** on Profile, or open
`http://localhost:3000/profile/edit` after logging in. Edit name,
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

### Change password

Edit Profile includes a separate Change Password form with current-password checks,
new-password validation, and matching confirmation. The new password must differ
from the current one and meet the registration rules. Profile-detail saves do not
change passwords; password changes do not discard unsaved profile details.

The new password is used for subsequent demo logins in this tab session; the public
default password no longer works there. Each user's override is separate, survives
logout/refresh, and resets when the tab session ends. Only a randomly salted
PBKDF2-SHA256 verifier is saved in `sessionStorage`, not the entered password.
This remains a browser-only demo, not production authentication. Use sample passwords
only. Web Crypto requires localhost or HTTPS. Changing the display email does not
change the original demo login email.

## Demo login accounts

### Professional accounts and Pro Portal

Registration includes **Sign up as a Professional** below **Already have an account?**.
The professional form supports Coach, Nutritionist, or Both, matching password
confirmation, duplicate-email validation, and functional browser-tab signup.
Only a salted password verifier is stored, never the entered password. Use fictional
credentials; these are demo accounts and no professional verification takes place.

After signup, log in using the new credentials to open `/professionals/dashboard`.
Only professional accounts see **Pro Portal** in the shared navbar. Regular users
and admins receive Access denied on direct portal URLs, including the coach/legacy
aliases; logged-out visitors return to Login. Professional accounts cannot open Admin.
These frontend checks are not secure backend authorization.

Portal profiles, plans, and other portal records are stored separately for each
professional in `sessionStorage`. New professionals start with empty client, plan,
and financial data, not another coach's sample records. Logout preserves tab-local
accounts/data for re-login; ending the tab session resets them. Existing regular
registration remains validation-only.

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
| pro@lockedin.com | Pro12345 |

These passwords are public demo data, not secure authentication. Never put real
credentials in frontend code. `frontend/js/pages/demo-session.js` stores only a
sample profile ID in `sessionStorage`, never the entered password. The demo identity
survives refresh within the tab session and ends on logout or when the tab session
ends. Blocked storage shows an error. This is a UI-only demonstration, not a secure
token, real authentication, or backend authorization.
Admin navigation and every admin route (including legacy HTML URLs) are guarded
by the immutable demo profile role. Only Nina's demo identity has the `admin` role.
Regular users see Access denied for direct admin URLs; logged-out visitors return
to Login. Changing a profile's display email or name cannot grant admin access.
These are frontend UX restrictions only, not protection against browser tampering.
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

## SRS documents

The requirements documents live in `docs/srs/`. The `.docx` files are generated by
Node scripts that use the `docx` package (installed by `npm install` at the root):

```sh
npm run srs:full    # writes docs/srs/Software_Requirements_Specification_FitHub.docx
npm run srs:clean   # writes docs/srs/Software_Requirements_Specification_LockedIn.docx (and the FitHub copy)
```

Running a script overwrites the matching `.docx`, including any manual edits made in Word.
