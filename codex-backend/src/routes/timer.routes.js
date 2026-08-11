const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeUser } = require('../utils/serialize');
const { computeCompletionGains } = require('../utils/xp');

const router = express.Router();

// POST /api/timer/complete - Conclude a customizable Grimoire focus study lock session
router.post('/complete', requireAuth, (req, res) => {
  const { subject = 'Deep Study Focus', minutes = 25 } = req.body;
  const user = req.user;

  const validMinutes = Math.max(1, parseInt(minutes, 10) || 25);
  const xpBase = Math.round(validMinutes * 2.5);
  const coinsBase = Math.round(validMinutes * 0.8);
  const statPoints = validMinutes >= 45 ? 2 : 1;

  const g = computeCompletionGains(user, validMinutes >= 45 ? 'high' : 'med', 'int', xpBase, coinsBase, statPoints);
  
  db.prepare(`UPDATE users SET xp = ?, xp_max = ?, level = ?, coins = ?, ${g.statCol} = ? WHERE id = ?`)
    .run(g.xp, g.xpMax, g.level, g.coins, g.statValue, user.id);

  // Inscribe milestone
  db.prepare('INSERT INTO milestones (user_id, title, description, icon) VALUES (?, ?, ?, ?)')
    .run(user.id, `Grimoire Focus: ${subject}`, `Concluded ${validMinutes}m deep focus study lock (+${xpBase} INT XP, +${coinsBase} Gold)`, 'star');

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json({
    message: `Focus Grimoire Session complete! +${xpBase} INT XP, +${coinsBase} Gold awarded.`,
    gains: {
      xpGain: xpBase,
      coinsGain: coinsBase,
      stat: 'INT',
      statGain: statPoints,
      leveledUp: g.leveledUp,
    },
    user: serializeUser(updated),
  });
});

module.exports = router;
