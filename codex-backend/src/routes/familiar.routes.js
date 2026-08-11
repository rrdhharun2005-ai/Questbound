const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeUser } = require('../utils/serialize');
const { getFamiliarForClass } = require('../utils/classes');

const router = express.Router();

// GET /api/familiar - Get familiar details, hatching status, and passive buffs
router.get('/', requireAuth, (req, res) => {
  const u = req.user;
  const isHatched = u.level >= 5 || !!u.familiar_hatched;
  const familiarInfo = isHatched 
    ? getFamiliarForClass(u.class_name, u.level)
    : { name: 'Dormant Arcane Egg', icon: '🥚', desc: 'A mysterious egg glowing with cosmic embers. Hatches at Level 5!', hatched: false };

  res.json({
    familiar: {
      name: u.familiar_name || familiarInfo.name,
      level: u.familiar_level || 1,
      affinity: u.familiar_affinity ?? 20,
      icon: u.familiar_icon || familiarInfo.icon,
      hatched: isHatched,
      stage: !isHatched ? 'Dormant Egg (Unhatched)' : u.familiar_level >= 16 ? 'Astral Leviathan / Mythic Titan' : u.familiar_level >= 6 ? 'Abyssal Chimera' : 'Awakened Familiar',
      buffs: isHatched ? [
        '+8% Study XP matching your class focus',
        '+5% Gold Coins from Academic Bounties',
      ] : ['Dormant aura: Nurture egg to Level 5 to hatch.'],
    },
    user: serializeUser(u),
  });
});

// POST /api/familiar/feed - Feed familiar / nurture egg with quest essence
router.post('/feed', requireAuth, (req, res) => {
  const u = req.user;
  if (u.coins < 30) {
    return res.status(400).json({ error: 'Insufficient gold in treasury. Requires 30 Gold.' });
  }

  const newCoins = u.coins - 30;
  const newAffinity = Math.min(100, (u.familiar_affinity || 20) + 16);
  let newLevel = u.familiar_level || 1;
  let newIcon = u.familiar_icon || '🥚';
  let newName = u.familiar_name;
  let hatched = u.familiar_hatched;

  // Hatching check at Level 5
  if (u.level >= 5 && !hatched) {
    const classPet = getFamiliarForClass(u.class_name, u.level);
    newName = classPet.name;
    newIcon = classPet.icon;
    hatched = 1;
  }

  if (newAffinity === 100 && newLevel < 20) {
    newLevel += 1;
  }

  db.prepare('UPDATE users SET coins = ?, familiar_affinity = ?, familiar_level = ?, familiar_icon = ?, familiar_name = ?, familiar_hatched = ? WHERE id = ?')
    .run(newCoins, newAffinity, newLevel, newIcon, newName, hatched, u.id);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);
  res.json({
    message: `${updated.familiar_name} nourished with quest essence! Affinity at ${newAffinity}%.`,
    familiar: {
      name: updated.familiar_name,
      level: updated.familiar_level,
      affinity: updated.familiar_affinity,
      icon: updated.familiar_icon,
      hatched: !!updated.familiar_hatched,
    },
    user: serializeUser(updated),
  });
});

// POST /api/familiar/rename
router.post('/rename', requireAuth, (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Familiar name is required' });

  db.prepare('UPDATE users SET familiar_name = ? WHERE id = ?').run(name, req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: serializeUser(updated) });
});

module.exports = router;
