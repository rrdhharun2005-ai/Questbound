const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { suggestClasses } = require('../utils/classes');
const { serializeUser } = require('../utils/serialize');

const router = express.Router();

// Step 1 -> 2: submit interests/goals, get back suggested classes (nothing saved yet)
router.post('/suggest', requireAuth, (req, res) => {
  const { interests = [], goals = [] } = req.body;
  const suggestions = suggestClasses(interests, goals);
  res.json({ suggestions });
});

// Step 2 -> done: confirm a class choice, initialize the character
router.post('/confirm', requireAuth, (req, res) => {
  const { interests = [], goals = [], className, classFocus, startingStats } = req.body;
  if (!className || !startingStats) {
    return res.status(400).json({ error: 'className and startingStats are required' });
  }

  db.prepare(
    `UPDATE users SET
      interests = ?, goals = ?, class_name = ?, class_focus = ?,
      stat_int = ?, stat_str = ?, stat_agi = ?, stat_res = ?, stat_dex = ?,
      level = 1, xp = 0, xp_max = 500, coins = 0, streak = 0, onboarded = 1
     WHERE id = ?`
  ).run(
    JSON.stringify(interests),
    JSON.stringify(goals),
    className,
    classFocus || '',
    startingStats.INT ?? 8,
    startingStats.STR ?? 8,
    startingStats.AGI ?? 8,
    startingStats.RES ?? 8,
    startingStats.DEX ?? 8,
    req.user.id
  );

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: serializeUser(user) });
});

module.exports = router;
