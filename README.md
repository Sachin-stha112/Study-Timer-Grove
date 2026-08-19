# Grove — Study Timer (MERN)

A Pomodoro-style study timer with tasks, customizable focus/break durations, a sound alarm,
daily/weekly/monthly study stats, and a GitHub-style contribution heatmap on your profile.
Built with MongoDB, Express, React (Vite), Node, and Tailwind CSS v4.

## Features

- **Timer**: Focus, Short Break, Long Break modes with a circular progress ring
- **Customizable durations**: focus length, short/long break length, rounds before a long break — saved per user
- **Sound alarm**: generated in-browser (no audio files needed), 3 selectable tones, can be muted
- **Tasks**: add, complete, delete, link the active task to a focus session, pomodoro count per task
- **Auth**: signup/login with JWT, passwords hashed with bcrypt — use any dummy email/password
- **Activity log**: every signup, login, task change, and completed session is recorded and shown on the Profile page
- **Dashboard**: today/week/month totals, a 14-day focus-minutes chart, open tasks
- **Profile**: avatar, lifetime stats, and a 6-month GitHub-style heatmap of study minutes per day
- **Design**: glassmorphism cards on a dark green→black gradient background; timer stays sharp while
  surrounding panels are gently blurred until you hover/focus them (the "focus only what matters" effect)

## Project structure

```
study-timer-app/
  backend/     Express + MongoDB API (auth, tasks, sessions, activity)
  frontend/    React + Vite + Tailwind CSS v4 client
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI (local Mongo or a free MongoDB Atlas cluster) and a random JWT_SECRET
npm run dev      # starts on http://localhost:5000 (needs nodemon, included in devDependencies)
# or: npm start
```

You need a running MongoDB instance. Easiest options:
- Local: install MongoDB Community Server and use `mongodb://127.0.0.1:27017/study-timer`
- Free cloud: create a free cluster at MongoDB Atlas and paste its connection string into `MONGO_URI`

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api (default already matches)
npm run dev             # starts on http://localhost:5173
```

Open http://localhost:5173, sign up with any name/email/password, and start a focus session.

## API overview

| Method | Route                          | Description                          |
|--------|---------------------------------|---------------------------------------|
| POST   | /api/auth/signup                | Create account                       |
| POST   | /api/auth/login                 | Log in, returns JWT                  |
| GET    | /api/auth/me                    | Current user                         |
| PUT    | /api/auth/settings              | Update timer settings                |
| GET    | /api/tasks                      | List tasks                           |
| POST   | /api/tasks                      | Create task                          |
| PATCH  | /api/tasks/:id                  | Update/complete task, +1 pomodoro    |
| DELETE | /api/tasks/:id                  | Delete task                          |
| POST   | /api/sessions                   | Log a completed focus/break session  |
| GET    | /api/sessions/recent             | Last 50 sessions                     |
| GET    | /api/sessions/stats/daily        | Minutes per day (last N days)        |
| GET    | /api/sessions/stats/heatmap      | Minutes per day (last N months)      |
| GET    | /api/sessions/stats/summary      | Today/week/month/lifetime totals     |
| GET    | /api/activity                    | Recent account activity feed         |

All routes except signup/login require an `Authorization: Bearer <token>` header.

## Notes for this being a test project

- Email is never actually sent or verified — any string that looks like an email works.
- JWT is stored in `localStorage` for simplicity; for production you'd want httpOnly cookies + CSRF protection.
- The alarm sound is synthesized with the Web Audio API, so there are no binary assets to manage.
