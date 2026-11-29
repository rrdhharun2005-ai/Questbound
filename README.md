# Questbound

A gamified academic and life tracker. Daily habits, assignment deadlines, exams,
a focus timer and a grade calculator all award XP, gold and stat points, which
level up a character across 16 class archetypes.

Dark-fantasy interface built with vanilla JavaScript, a procedural Three.js
floating-castle backdrop and canvas atmosphere engines. Express + SQLite behind it.

## Running it

```bash
npm run setup     # installs the backend dependencies
npm start         # serves the API and the app on http://localhost:4000
```

Open <http://localhost:4000>. Use `npm run dev` for auto-restart on changes.

The API server also serves the frontend, so there is one origin, one command
and no CORS. Opening `index.html` straight off the filesystem also works — it
falls back to talking to `http://localhost:4000/api` — but serving it is simpler.

### Configuration

Copy `codex-backend/.env.example` to `codex-backend/.env` and set a real
`JWT_SECRET`:

```bash
cd codex-backend
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Without it the server generates a random secret at boot and warns, which means
every restart logs everyone out. With `NODE_ENV=production` a missing, short or
placeholder secret is a hard startup failure rather than a warning, so a
deployment cannot end up signing tokens that anyone with a copy of this
repository could forge.

The SQLite database is created at `codex-backend/data/codex.db` on first launch.

## Tests

```bash
npm test
```

Starts a backend on a throwaway port and database, loads the real inline script
out of `index.html` into a stubbed DOM, and drives the actual login, signup and
session-restore functions against it: wrong passwords, taken emails, short
passwords, expired tokens, session restore after a reload, and the server being
unreachable.

## Layout

```
index.html                 the whole frontend: markup, styles, 23 script sections
assets/                    shared imagery
codex-backend/             Express + SQLite API (see codex-backend/README.md)
codex-3d-landing/          standalone static landing page
test/auth-flow.test.js     auth and session end-to-end checks
```

## Demo account

`hero@codex.app` / `hero123` is a populated sample account, reachable from the
"Try the demo account" button on the login screen. On a fresh database the first
login to that address creates it. Every other account starts genuinely empty:
no seeded courses, habits or milestones, and no GPA until you enter grades.
