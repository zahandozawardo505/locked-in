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
| `docs/revision/` | User-experience revision guide (PDF), the SDD explained simply (PDF), the six diagrams explained (PDF) and a 3.5-minute demo video of every role (MP4) |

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
  workouts, custom routines, Pro Portal or admin data) into the browser cache the page scripts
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
| Workouts      | `GET/PUT workouts/history/` · `GET/PUT/DELETE workouts/active/` · `GET/PUT workouts/routines/` (custom routines)                              |
| Professionals | `GET professionals/` · `POST professionals/register/` · `GET/PUT professionals/portal/`                                                       |
| Coaching      | `GET coaching/professionals/<id>/` · `GET/POST coaching/plans/` · `PATCH/DELETE coaching/plans/<id>/` · `GET coaching/subscribers/` · `GET/POST coaching/subscriptions/` · `PATCH coaching/subscriptions/<id>/` |
| Messages      | `GET/POST messages/threads/` · `GET/POST messages/threads/<id>/messages/` (JSON or multipart with a file) · `GET messages/attachments/<id>/` |
| Community     | `GET/POST community/posts/` · `PATCH/DELETE community/posts/<key>/` · `GET community/activity/?posts=…` · `POST community/posts/<key>/like/` · `POST community/posts/<key>/comments/` · `POST/GET community/reports/` · `PATCH community/reports/<id>/` · `GET community/users/<id>/` |
| Site & admin  | `GET site/settings/` · `GET/PUT site/admin-store/` · `GET site/users/`                                                                        |

All paths start with `/api/`.

## What is built

- **Coaching** (`backend/apps/coaching/`): professionals publish workout, meal and
  coaching plans with content; members subscribe, the professional accepts or
  declines, and the member reads the plan on `/coaching`. No payments are taken.
  The Pro Portal's plans, applications and clients come from these tables.
- **Messaging** (`backend/apps/messaging/`): `/messages` is a private chat between a
  member and a professional who share a pending or active subscription. PDF and
  image files up to 5 MB are checked on the server, stored under `backend/media/`,
  and only the two people in the chat can download them.
- **Custom routines**: members build their own routines on `/exercises`
  (Create routine); they are saved with `workouts/routines/`.
- **Training summary**: the Training tab of `/profile` shows weekly volume and
  personal records from the saved workouts.
- **Community**: members post, edit and delete their own posts, open member
  profiles, and report posts or members; reports go to `/admin/reports`.

### Known limits

- Coach and nutritionist pages show real professional accounts at the top and
  the original sample profiles below them (marked "Sample profile").
- The admin dashboard's applications list and audit log are still saved as one
  JSON document (`AdminDocument`); member reports have their own table.
- New messages are fetched every 5 seconds; there is no push or e-mail notification.

## Frontend structure

- `frontend/index.html` is Vite's root shell; all pages are in `frontend/pages/**/*.jsx`.
- `frontend/main.jsx` loads styles, fetches the session, then renders `App.jsx`.
- `frontend/App.jsx` picks the page and renders the shared navbar, footer
  and save-status banner. **Do not add another navbar inside a page.**
- Page logic lives in `frontend/js/pages/*.js` controllers started by each page.
- Styles: `css/variables.css` holds the colour and type tokens, `css/brand.css`
  the shared look, and `css/pages/` the per-page styles.

Add a page by creating a JSX component and registering it in `App.jsx`.

### Main URLs

`/`, `/login`, `/register`, `/profile`, `/profile/edit`, `/coaches`,
`/nutritionists`, `/community/posts`, `/exercises`, `/exercises/details?id=push-day`,
`/exercises/session?id=push-day`, `/tracker`, `/professionals/apply`,
`/professionals/dashboard`, `/professionals/details?id=<id>`, `/coaching`, `/messages`,
`/about`, `/admin`, `/admin/users`, `/admin/applications`, `/admin/reports`.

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
