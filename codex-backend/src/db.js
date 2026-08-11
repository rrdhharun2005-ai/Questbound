const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const dbPath = process.env.DB_PATH || path.join(DATA_DIR, 'codex.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  xp INTEGER NOT NULL DEFAULT 0,
  xp_max INTEGER NOT NULL DEFAULT 500,
  coins INTEGER NOT NULL DEFAULT 50,
  streak INTEGER NOT NULL DEFAULT 1,
  potions INTEGER NOT NULL DEFAULT 1,
  last_active_date TEXT,
  class_name TEXT NOT NULL DEFAULT 'Unawakened Novice',
  class_focus TEXT NOT NULL DEFAULT 'Path Undecided',
  familiar_name TEXT NOT NULL DEFAULT 'Dormant Arcane Egg',
  familiar_level INTEGER NOT NULL DEFAULT 1,
  familiar_affinity INTEGER NOT NULL DEFAULT 20,
  familiar_icon TEXT NOT NULL DEFAULT '🥚',
  familiar_hatched INTEGER NOT NULL DEFAULT 0,
  equipped_skin TEXT NOT NULL DEFAULT 'default',
  equipped_aura TEXT NOT NULL DEFAULT 'none',
  interests TEXT NOT NULL DEFAULT '[]',
  goals TEXT NOT NULL DEFAULT '[]',
  stat_int INTEGER NOT NULL DEFAULT 0,
  stat_str INTEGER NOT NULL DEFAULT 0,
  stat_agi INTEGER NOT NULL DEFAULT 0,
  stat_res INTEGER NOT NULL DEFAULT 0,
  stat_dex INTEGER NOT NULL DEFAULT 0,
  onboarded INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Sacred Daily Quests / Habit Rituals
CREATE TABLE IF NOT EXISTS daily_quests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  stat TEXT NOT NULL DEFAULT 'INT',
  xp INTEGER NOT NULL DEFAULT 40,
  coins INTEGER NOT NULL DEFAULT 20,
  done INTEGER NOT NULL DEFAULT 0,
  type TEXT NOT NULL DEFAULT 'check',
  tag TEXT NOT NULL DEFAULT 'Habit',
  last_completed_date TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Scheduled Tasks & Timed Bounties with Deadlines & Countdowns
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  course TEXT DEFAULT 'General',
  tag TEXT DEFAULT 'General',
  due TEXT,
  priority TEXT NOT NULL DEFAULT 'med',
  cat TEXT NOT NULL DEFAULT 'int',
  status TEXT NOT NULL DEFAULT 'todo',
  is_boss INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 65,
  coins INTEGER NOT NULL DEFAULT 30,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT
);

-- Arcane Calendar & Schedule (Lectures, Quizzes, Study Blocks, Deadlines)
CREATE TABLE IF NOT EXISTS calendar_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  course TEXT DEFAULT 'General',
  date TEXT,
  day TEXT,
  time TEXT DEFAULT '09:00',
  cat TEXT NOT NULL DEFAULT 'int',
  event_type TEXT NOT NULL DEFAULT 'lecture',
  notes TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade TEXT NOT NULL DEFAULT 'A',
  current_pct REAL NOT NULL DEFAULT 90,
  credits INTEGER NOT NULL DEFAULT 4,
  final_weight REAL NOT NULL DEFAULT 0.3
);

CREATE TABLE IF NOT EXISTS milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'star',
  achieved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  deadline TEXT,
  target_pct REAL NOT NULL DEFAULT 80,
  progress_pct REAL NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bazaar_purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  price INTEGER NOT NULL,
  purchased_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`);

// Safe table migrations for existing database columns
const userColumns = db.prepare("PRAGMA table_info(users)").all().map(c => c.name);
if (!userColumns.includes('familiar_hatched')) db.exec("ALTER TABLE users ADD COLUMN familiar_hatched INTEGER NOT NULL DEFAULT 0;");

const eventColumns = db.prepare("PRAGMA table_info(calendar_events)").all().map(c => c.name);
if (!eventColumns.includes('date')) db.exec("ALTER TABLE calendar_events ADD COLUMN date TEXT;");
if (!eventColumns.includes('course')) db.exec("ALTER TABLE calendar_events ADD COLUMN course TEXT DEFAULT 'General';");
if (!eventColumns.includes('event_type')) db.exec("ALTER TABLE calendar_events ADD COLUMN event_type TEXT NOT NULL DEFAULT 'lecture';");
if (!eventColumns.includes('notes')) db.exec("ALTER TABLE calendar_events ADD COLUMN notes TEXT DEFAULT '';");

module.exports = db;
