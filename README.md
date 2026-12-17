# Locked-In

Locked-In is a fitness and coaching platform: workout logging, nutrition and
body tracking, coaches and nutritionists, and a community feed.

## Technology stack

- **Frontend:** React 18, Vite, Bootstrap 5 (`frontend/`)
- **Backend:** Django 5.1 + Django REST Framework, SQLite for development (`backend/`)

## Repository layout

| Path           | Contents                                                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/`    | The React web app                                                                                                                                                                            |
| `backend/`     | Django project: accounts, tracking, nutrition, workouts, community, admin                                                                                                                    |
| `docs/design/` | Phase II Software Design Document (Word + PDF), diagrams ([diagrams/README.md](docs/design/diagrams/README.md)), UI screenshots and the [unit test catalogue](docs/design/test-catalogue.md) |
| `docs/srs/`    | Software Requirements Specification documents and the scripts that generate them                                                                                                             |

## Run it locally

You need Node.js 18+ and Python 3.11+. Use two terminals.

**1. Backend (port 8000)**

```sh
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # macOS/Linux: cp .env.example .env
python manage.py migrate
python manage.py seed_demo      # creates the test accounts below with sample data
python manage.py runserver
```

**2. Frontend (port 3000)**

From the repository root:

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. Vite forwards `/api` to Django, so the browser
talks to one address and the login cookie just works.

Django's own admin site (for browsing the database) is at
`http://localhost:3000/django-admin/`; log in with the admin test account.
(`/admin` is the React admin dashboard.)

### Test accounts

Created by `python manage.py seed_demo`. These passwords are public; never use
them outside local development.

| Email              | Password   | Role         |
| ------------------ | ---------- | ------------ |
| alex@example.com   | Fitness123 | Member       |
| sara@example.com   | Workout123 | Member       |
| omar@example.com   | Healthy123 | Member       |
| admin@lockedin.com | Admin123   | Admin        |
| pro@lockedin.com   | Pro12345   | Professional |

`python manage.py seed_demo --reset` puts their sample data back.

### Tests

```sh
cd backend && python manage.py test apps     # backend
npm --prefix frontend test                   # frontend helpers
npm run build                                # production build check
```

## How the frontend and backend fit together

- **Accounts**: register, log in, log out, edit profile and change password all
  go to `/api/auth/...`. Django keeps the session in an HttpOnly cookie; every
  write needs the CSRF token, which `frontend/js/api/client.js` sends for you.
- **Your data**: on every page load `frontend/js/api/sync.js` fetches
  `/api/auth/bootstrap/` (profile, goals, weights, measurements, food diary,
  workouts, Pro Portal or admin data) into the browser cache the page scripts
  read. When a page saves, `push()` sends the change to the API in the
  background. If a save fails, a warning appears at the bottom of the screen.
- **Permissions** are checked by the server: members can only see their own
  data, the Pro Portal needs a professional account, the admin API needs an
  admin account. The navbar only hides links; it is not the security.

### Main API endpoints

| Area          | Endpoints                                                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts      | `POST auth/register/`, `auth/login/`, `auth/logout/`, `auth/password/` · `GET/PATCH auth/me/` · `GET auth/bootstrap/`                         |
| Progress      | `GET/PUT progress/` · `POST progress/weights/` · `DELETE progress/weights/<id>/` · `PATCH progress/goals/<id>/`                               |
| Nutrition     | `GET/PUT nutrition/` · `POST nutrition/meals/`                                                                                                |
| Workouts      | `GET/PUT workouts/history/` · `GET/PUT/DELETE workouts/active/`                                                                               |
| Professionals | `GET professionals/` · `POST professionals/register/` · `GET/PUT professionals/portal/`                                                       |
| Community     | `GET/POST community/posts/` · `GET community/activity/?posts=…` · `POST community/posts/<key>/like/` · `POST community/posts/<key>/comments/` |
| Site & admin  | `GET site/settings/` · `GET/PUT site/admin-store/` · `GET site/users/`                                                                        |

All paths start with `/api/`.

## Open for the team

These parts are not built yet and are good tasks to pick up:

- **Coaching** (`backend/apps/coaching/`): members subscribing to a coach or nutritionist.
  The Pro Portal could then show real clients instead of its own saved list.
- **Messaging** (`backend/apps/messaging/`): the `/messages` page is a placeholder.
- **Member-written community posts**: the API exists (`POST community/posts/`);
  the feed still shows the 12 sample posts plus real likes and comments.
- **Coach and nutritionist directories** still use sample profiles;
  `GET /api/professionals/` lists real professional accounts.
- **Admin dashboard**: its moderation lists (reports, applications) are saved
  as one document; turning them into real tables, and showing new professional
  applications from `ProfessionalProfile.application`, is a natural next step.
- **Member profile pictures** are uploaded in Edit Profile and saved to the account;
  JPEG, PNG, and WebP inputs up to 2 MB are resized to 512 px and validated by the server.
  Pro Portal's separate specialist picture is still stored only in the browser.

## Frontend structure

- `frontend/index.html` is Vite's root shell; all pages are in `frontend/pages/**/*.jsx`.
- `frontend/main.jsx` loads styles, fetches the session, then renders `App.jsx`.
- `frontend/App.jsx` picks the page and renders the shared navbar, footer,
  chat panel and save-status banner. **Do not add another navbar inside a page.**
- Page logic lives in `frontend/js/pages/*.js` controllers started by each page.
- Styles: `css/variables.css` holds the colour and type tokens, `css/brand.css`
  the shared look, and `css/pages/` the per-page styles.

Add a page by creating a JSX component and registering it in `App.jsx`.

### Main URLs

`/`, `/login`, `/register`, `/profile`, `/profile/edit`, `/coaches`,
`/nutritionists`, `/community/posts`, `/exercises`, `/exercises/details?id=push-day`,
`/exercises/session?id=push-day`, `/tracker`, `/professionals/apply`,
`/professionals/dashboard`, `/admin`, `/admin/users`, `/admin/applications`,
`/admin/reports`.

Production hosting must send unknown paths to `/index.html` and `/api/` to Django.

## SRS documents

The requirements documents live in `docs/srs/`. The `.docx` files are generated by
Node scripts that use the `docx` package (installed by `npm install` at the root):

```sh
npm run srs:full    # writes docs/srs/Software_Requirements_Specification_FitHub.docx
npm run srs:clean   # writes docs/srs/Software_Requirements_Specification_LockedIn.docx (and the FitHub copy)
```

Running a script overwrites the matching `.docx`, including any manual edits made in Word.
The committed `Software_Requirements_Specification_LockedIn.docx` has such edits (the cover
page with the team names), so edit that file in Word rather than regenerating it.
