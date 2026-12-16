# MediTrack — personal medicine & health routine manager

A full‑stack MERN app: **React 18 + React Bootstrap + Recharts** on the front, **Node/Express + MongoDB (Mongoose)** on the back, with JWT authentication.

## Features

- **Dashboard** – today's progress ring and blister‑pack strip, 7‑day adherence chart, up‑next doses, low‑stock alerts, latest vitals, medicine‑type donut
- **Today's doses** – grouped by morning / afternoon / evening / night, Take / Skip / Undo, "Take all", overdue flags, browse past days
- **Medicines** – add/edit/pause/delete, multiple dose times, days of week, course dates, food instructions, colour coding, stock tracking with auto‑decrement and refills
- **Routines** – daily habits with categories, streaks, last‑7‑day tick grid, completion chart
- **Health log** – weight, blood pressure, heart rate, blood sugar, sleep, water; line charts with healthy‑range bands, 7/30/90‑day stats
- **Reports** – daily adherence (stacked bars + line), per‑medicine adherence, outcome donut, time‑of‑day slip analysis, routine completion; printable
- **Profile** – medical details, emergency and doctor contacts, password change
- Collapsible sidebar (off‑canvas on mobile), light/dark mode, fully responsive

## Requirements

- Node.js 18+ (20 LTS recommended)
- MongoDB 6+ running locally, or a MongoDB Atlas connection string

## Quick start

```bash
# 1. Install everything (root, server, client)
npm run install:all

# 2. Configure the API (a ready-to-use server/.env is included for local MongoDB)
#    Edit server/.env to point MONGO_URI at Atlas if needed, and change JWT_SECRET.

# 3. (Optional) load a demo account with 30 days of history
npm run seed          # -> demo@dosey.app / demo1234

# 4. Run API (port 5000) and web app (port 5173) together
npm run dev
```

Open **http://localhost:5173**. The Vite dev server proxies `/api` to `http://localhost:5000`.

Running them separately works too:

```bash
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

## Production

```bash
npm run build    # builds client/dist
npm start        # Express serves the API and the built React app on PORT
```

## Project structure

```
dosey/
├── server/
│   ├── config/db.js            MongoDB connection
│   ├── middleware/auth.js      JWT guard
│   ├── models/                 User, Medicine, DoseLog, Routine, HealthLog
│   ├── routes/                 auth, medicines, doses, routines, health, dashboard, reports
│   ├── utils/                  date + schedule/adherence helpers
│   ├── seed.js                 demo data
│   └── server.js
└── client/
    └── src/
        ├── api/client.js       axios instance + token interceptor
        ├── context/            Auth, Theme (light/dark), Toasts
        ├── components/         Layout, Sidebar, DosePocket, ProgressRing, modals, charts helpers
        ├── pages/              Dashboard, Schedule, Medicines, Routines, Health, Reports, Profile, Login, Register
        └── index.css           design tokens + all custom styles
```

## API overview

All routes except `/api/auth/register` and `/api/auth/login` need `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create account / sign in |
| GET, PUT | `/api/auth/me` | Read / update profile |
| PUT | `/api/auth/password` | Change password |
| GET, POST | `/api/medicines` | List / create |
| PUT, DELETE | `/api/medicines/:id` | Update / delete |
| POST | `/api/medicines/:id/refill` | Add stock |
| GET | `/api/doses?date=YYYY-MM-DD` | Day schedule merged with logs |
| POST | `/api/doses` | `{ medicineId, date, time, status: taken\|skipped\|pending }` |
| GET, POST | `/api/routines` | List (with streaks) / create |
| PUT, DELETE | `/api/routines/:id` | Update / delete |
| POST | `/api/routines/:id/toggle` | Toggle completion for `{ date }` |
| GET, POST | `/api/health?type=&days=` | Readings / add reading |
| DELETE | `/api/health/:id` | Delete reading |
| GET | `/api/dashboard?date=` | Dashboard summary |
| GET | `/api/reports?days=7\|30\|90` | Adherence analytics |

Dates are stored as local `YYYY-MM-DD` strings sent by the browser, so schedules never drift across time zones.

> Dosey is a personal tracking tool, not medical advice. Always follow your doctor's instructions.
