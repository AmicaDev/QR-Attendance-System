# KU QR-Code Attendance Management System (proposed)

A proposed QR-code student attendance system for a Kampala University use case. It is **not** an officially approved or deployed
university system; institutional policies, retention periods and integrations must be reviewed and configured before real use.
A QR scan shows that an authenticated account submitted a valid, short-lived code. It is **not** proof of physical presence.

```
ku-qr-attendance/
├── backend/       Django 5.2 + DRF + PostgreSQL API (15 apps under apps/, tests in tests/)
├── frontend/      React 19 + Vite, pure CSS, React Router, Axios, Recharts, html5-qrcode (tests beside the code)
├── scripts/       Checks that run against a live stack (student journey, lecturer contract check, QR decode check)
├── documentation/ API / schema / deployment / user guide / test report (completed in the final phases)
└── README.md
```

## Run locally
Backend (needs PostgreSQL; copy `backend/.env.example` to `backend/.env` and set the values):
```
cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements-dev.txt
python manage.py migrate
python manage.py seed_demo_data --password '<a strong demo password>'     # SYNTHETIC data, DEBUG only
python manage.py runserver
```
Frontend (proxies `/api` to the backend, so the browser sees one origin):
```
cd frontend && npm install && npm run dev        # http://localhost:5173
```
Create the first real administrator with `python manage.py bootstrap_superadmin` (reads `BOOTSTRAP_ADMIN_*` from the environment).

## Test
```
cd backend  && python manage.py test tests --settings=config.settings.testing     # needs PostgreSQL
cd frontend && npm test
```

## Deploy to Render (Backend) & Vercel (Frontend)
- **Backend (Render):** Use the root `render.yaml` Blueprint (or create a Web Service with Root Directory `backend`, Build Command `bash build.sh`, Start Command `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 3`, Health Check Path `/api/v1/health/`). Set `DJANGO_SETTINGS_MODULE=config.settings.production`, `DATABASE_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, and optional `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD`.
- **Frontend (Vercel):** Import the repository in Vercel and set **Root Directory** to `frontend` (Build Command `npm run build`, Output Directory `dist`). Update the `/api/:path*` rewrite target in `frontend/vercel.json` if your Render service URL differs from `https://kuqr-backend.onrender.com`.

## Scheduled jobs (configured in `render.yaml`)
`close_expired_sessions`, `send_low_attendance_warnings`, `purge_old_records`, `purge_expired_exports` (all `manage.py` commands).
