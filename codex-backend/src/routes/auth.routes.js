const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { signToken } = require('../utils/jwt');
const { requireAuth } = require('../middleware/auth');
const { serializeUser } = require('../utils/serialize');

const router = express.Router();

router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: 'An account with that email already exists in the High Archives' });

  const passwordHash = bcrypt.hashSync(password, 10);
  
  // New users start as an Unawakened Novice with 0 stats and a Dormant Egg
  const info = db
    .prepare(`
      INSERT INTO users (
        name, email, password_hash, level, xp, xp_max, coins, streak, potions,
        class_name, class_focus, familiar_name, familiar_level, familiar_affinity, familiar_icon, familiar_hatched,
        stat_int, stat_str, stat_agi, stat_res, stat_dex, onboarded
      ) VALUES (?, ?, ?, 1, 0, 500, 50, 1, 1, 'Unawakened Novice', 'Path Undecided', 'Dormant Arcane Egg', 1, 20, '🥚', 0, 0, 0, 0, 0, 0, 1)
    `)
    .run(name, email.toLowerCase(), passwordHash);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const token = signToken(user.id);
  res.status(201).json({ token, user: serializeUser(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  
  // Default demo user fallback seed if clean database
  if (!user && (email.toLowerCase() === 'hero@codex.app' || email.toLowerCase() === 'scholar@arcanum.edu')) {
    const passwordHash = bcrypt.hashSync(password || 'hero123', 10);
    const info = db
      .prepare(`
        INSERT INTO users (
          name, email, password_hash, level, xp, xp_max, coins, streak, potions,
          class_name, class_focus, familiar_name, familiar_level, familiar_affinity, familiar_icon, familiar_hatched,
          stat_int, stat_str, stat_agi, stat_res, stat_dex, onboarded
        ) VALUES ('Aria Whitfield', ?, ?, 12, 2140, 3000, 1280, 18, 2, 'Battlemage', 'INT + STR', 'Ignis the Abyssal Hatchling', 8, 84, '🐉', 1, 58, 52, 24, 33, 19, 1)
      `)
      .run(email.toLowerCase(), passwordHash);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  }

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid incantation or secret cipher (email or password)' });
  }

  const token = signToken(user.id);
  res.json({ token, user: serializeUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

module.exports = router;
