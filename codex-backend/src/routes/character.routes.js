const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeUser } = require('../utils/serialize');
const { classLibrary, isUnlocked, CLASSES } = require('../utils/classes');

const router = express.Router();

// GET /api/character - Full hero sheet, stats, and class matrix
router.get('/', requireAuth, (req, res) => {
  const u = req.user;
  const stats = { INT: u.stat_int, STR: u.stat_str, AGI: u.stat_agi, RES: u.stat_res, DEX: u.stat_dex };
  res.json({
    user: serializeUser(u),
    classes: classLibrary(stats, u.class_name),
    stats,
  });
});

router.get('/classes', requireAuth, (req, res) => {
  const u = req.user;
  const stats = { INT: u.stat_int, STR: u.stat_str, AGI: u.stat_agi, RES: u.stat_res, DEX: u.stat_dex };
  res.json({
    classes: classLibrary(stats, u.class_name),
  });
});

// POST /api/character/adopt - Adopt an archetype/class
router.post('/adopt', requireAuth, (req, res) => {
  const { className, classFocus } = req.body;
  if (!className) return res.status(400).json({ error: 'className is required' });

  const u = req.user;
  const stats = { INT: u.stat_int, STR: u.stat_str, AGI: u.stat_agi, RES: u.stat_res, DEX: u.stat_dex };
  const targetClass = CLASSES.find(c => c.name.split(' / ')[0].toLowerCase() === className.toLowerCase() || c.name.toLowerCase() === className.toLowerCase());
  
  if (targetClass && !isUnlocked(stats, targetClass)) {
    return res.status(403).json({ error: `Archetype locked. Requires ${targetClass.pair.join('+')} stats at threshold.` });
  }

  const newFocus = classFocus || (targetClass ? targetClass.pair.join(' + ') : u.class_focus);
  const cleanName = targetClass ? targetClass.name.split(' / ')[0] : className;

  db.prepare('UPDATE users SET class_name = ?, class_focus = ? WHERE id = ?').run(cleanName, newFocus, u.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);

  res.json({
    message: `You have adopted the ${cleanName} archetype!`,
    user: serializeUser(updated),
  });
});

// POST /api/character/checkin - Daily streak check-in with streak freeze (mana potion) protection
router.post('/checkin', requireAuth, (req, res) => {
  const u = req.user;
  const today = new Date().toISOString().slice(0, 10);
  let streak = u.streak;
  let potions = u.potions;
  let potionUsed = false;

  if (u.last_active_date === today) {
    // already active today
  } else if (u.last_active_date) {
    const last = new Date(u.last_active_date);
    const diffDays = Math.round((new Date(today) - last) / 86400000);
    if (diffDays === 1) {
      streak += 1;
    } else if (diffDays === 2 && potions > 0) {
      // Missed 1 day, but saved by Mana Potion (Streak Freeze)!
      potions -= 1;
      potionUsed = true;
      streak += 1;
    } else {
      streak = 1;
    }
  } else {
    streak = 1;
  }

  db.prepare('UPDATE users SET streak = ?, potions = ?, last_active_date = ? WHERE id = ?').run(streak, potions, today, u.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);

  res.json({
    user: serializeUser(updated),
    potionUsed,
    streak,
  });
});

module.exports = router;
