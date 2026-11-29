# Codex Dark Fantasy Backend

REST API for the **Codex Dark Fantasy Academic & Life RPG Tracker** (Sacred Daily Habit Rituals, Scheduled Timed Deadlines/Bounties with Countdowns, Anti-Distraction Focus Study Lock, Magical Familiar Companion Evolution, Mystic Bazaar Virtual Store, High Archives Grade & What-If Calculator, and 16 Base/Hybrid/Prestige Archetypes).

## Stack

- **Node.js + Express** — REST API
- **SQLite (via `better-sqlite3`)** — embedded, file-based database, zero setup
- **JWT + bcrypt** — token auth & cipher hashing

## Quick Setup

```bash
cd codex-backend
npm install
cp .env.example .env      # set PORT and a real JWT_SECRET
npm start                 # or: npm run dev (nodemon auto-restart)
```

Or from the repository root: `npm run setup && npm start`.

The server listens on `http://localhost:4000` by default and **also serves the
frontend** (`index.html` at `/`, `assets/` at `/assets`, the standalone landing
page at `/landing`), so the whole app runs from one origin with no CORS. Those
mounts are named explicitly rather than serving the repository root, because the
root also holds `data/codex.db` and the Python virtualenv, which must never be
reachable over HTTP.

The SQLite database is automatically generated at `./data/codex.db` on first launch.

Health check: `GET /api/health`

### JWT_SECRET

`JWT_SECRET` must be at least 32 characters and must not be a known placeholder
value. If it is missing or weak the server generates a random one and warns,
which logs everyone out on each restart. Under `NODE_ENV=production` it refuses
to start instead, so a deployment cannot sign tokens that anyone holding a copy
of this repository could forge.

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Tests

`npm test` from the repository root runs the auth and session end-to-end checks
against a backend on a throwaway port and database.

## Project Structure

```
src/
  db.js                     # SQLite connection + schema migrations (daily_quests, tasks, users, etc.)
  app.js                    # Express app, mounting all Dark Fantasy routes
  index.js                  # Server entrypoint
  middleware/auth.js        # JWT bearer-token guard, attaches req.user
  utils/
    jwt.js                  # Token sign & verify
    classes.js              # 16 Base/Hybrid/Prestige archetypes + unlock criteria
    xp.js                   # XP/stat-gain/level-up curves & gold bonuses
    serialize.js            # DB row -> API JSON shaping
  routes/
    auth.routes.js          # /api/auth (register, login, me)
    onboarding.routes.js    # /api/onboarding (divination suggest & confirm)
    daily-quests.routes.js  # /api/daily-quests (sacred habits, toggle, daily reset, stat rewards)
    tasks.routes.js         # /api/tasks (scheduled deadlines, countdowns, Boss Quests, Kanban)
    calendar.routes.js      # /api/calendar (interactive arcane timetable)
    records.routes.js       # /api/records (courses, GPA, what-if exam calculator, milestones)
    character.routes.js     # /api/character (hero sheet, adopt class, streak freeze check-in)
    familiar.routes.js      # /api/familiar (pet companion feeding, evolution, buffs)
    bazaar.routes.js        # /api/bazaar (virtual store, mana potions, XP tomes, aura skins)
    timer.routes.js         # /api/timer (focus grimoire pomodoro study lock XP rewards)
    campaigns.routes.js     # /api/campaigns (goal campaigns + threshold massive XP dump)
    dashboard.routes.js     # /api/dashboard (sanctum summary)
```

## API Reference

All routes except `/api/auth/*` and `/api/health` require:
`Authorization: Bearer <token>`

---

### 1. Sacred Daily Quests (Habits & Consistency Engine)
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/daily-quests` | — | Returns all daily habit rituals with daily completion status & summary. |
| POST | `/api/daily-quests` | `{title, stat, type: "check"\|"timer"\|"log", tag, xp, coins}` | Inscribes a new repeatable daily ritual. |
| POST | `/api/daily-quests/:id/toggle` | — | Toggles ritual completion. First daily complete awards XP, Gold, +1 to stat, and checks for level up! |
| DELETE | `/api/daily-quests/:id` | — | Removes daily ritual. |

---

### 2. Scheduled Tasks & Timed Bounties (Due Date & Countdown Engine)
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/tasks` | — | Returns all scheduled tasks with live countdowns (`urgent`, `impending`, `ontrack`) and grouped Kanban columns. |
| POST | `/api/tasks` | `{title, course, due: "2026-08-11T17:00", priority: "high"\|"med"\|"low", cat: "int"\|"str"\|"agi"\|"res"\|"dex", isBoss: boolean}` | Inscribes a scheduled deadline/bounty. |
| PATCH | `/api/tasks/:id` | `{status: "todo"\|"progress"\|"submitted", title?, course?, due?, priority?, isBoss?}` | Moves status. Moving to `submitted` awards massive/standard XP and Gold. |
| DELETE | `/api/tasks/:id` | — | Deletes task. |

---

### 3. Magical Familiar Companion
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/familiar` | — | Returns familiar status, evolution stage, hunger/affinity, and passive buffs. |
| POST | `/api/familiar/feed` | — | Feeds familiar quest essence (costs 30 Gold, +16% Affinity, evolves at 100%). |
| POST | `/api/familiar/rename` | `{name: string}` | Renames familiar. |

---

### 4. Mystic Bazaar (Virtual Store)
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/bazaar` | — | Returns store catalog (Mana Potions, XP Tomes, Focus Elixirs, Skins) & user treasury. |
| POST | `/api/bazaar/buy` | `{itemId: string}` | Purchases item with Gold validation and applies benefits (e.g. +1 Mana Potion streak freeze). |

---

### 5. Focus Grimoire Study Timer
| Method | Route | Body | Description |
|---|---|---|---|
| POST | `/api/timer/complete` | `{subject: string, minutes: number}` | Concludes a 25-minute Pomodoro study lock session, yields +65 INT XP and +20 Gold! |

---

### 6. High Archives (Grades & What-If Calculator)
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/records/courses` | — | Course grades, credits, letter standings, and cumulative GPA calculation. |
| POST | `/api/records/courses` | `{name, currentPct, credits, finalWeight}` | Inscribes new course grimoire. |
| POST | `/api/records/whatif` | `{currentPct, targetFinalPct, courseId?}` | Calculates projected final course percentage and letter grade. |
| GET / POST | `/api/records/milestones` | `{title, description, icon}` | Milestone chronicle. |

---

### 7. Character Sheet & Archetype Matrix
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/character` | — | Hero stats, Runic Pentagon radar coordinates, and 16 class unlock statuses. |
| POST | `/api/character/adopt` | `{className, classFocus}` | Switches active archetype if unlocked at stat thresholds. |
| POST | `/api/character/checkin` | — | Daily streak checkin with Mana Potion (streak freeze) protection. |

---

### 8. Arcane Timetable (Schedule)
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/calendar` | — | Weekly lecture, lab, and gym schedule. |
| POST | `/api/calendar` | `{day: "Mon".."Sun", time: "9:00", title, cat}` | Adds event slot. |
| DELETE | `/api/calendar/:id` | — | Deletes timetable slot. |

---

### 9. Sanctum Dashboard
| Method | Route | Body | Description |
|---|---|---|---|
| GET | `/api/dashboard` | — | Aggregated home view with daily habits, impending bounties (<48h), familiar status, and active campaign. |
