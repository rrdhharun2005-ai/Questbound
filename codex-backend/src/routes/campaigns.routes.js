const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeCampaign, serializeUser } = require('../utils/serialize');
const { nextXpMax } = require('../utils/xp');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM campaigns WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json({ campaigns: rows.map(serializeCampaign) });
});

router.post('/', requireAuth, (req, res) => {
  const { title, deadline, targetPct = 80 } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  const info = db
    .prepare('INSERT INTO campaigns (user_id, title, deadline, target_pct) VALUES (?, ?, ?, ?)')
    .run(req.user.id, title, deadline || null, targetPct);
  const c = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ campaign: serializeCampaign(c) });
});

// Update progress. Crossing the target threshold triggers the "massive EXP dump" + level-up + coins.
router.patch('/:id', requireAuth, (req, res) => {
  const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!campaign) return res.status(404).json({ error: 'Campaign not found' });

  const { progressPct } = req.body;
  if (progressPct === undefined) return res.status(400).json({ error: 'progressPct is required' });

  const crossedThreshold = !campaign.completed && progressPct >= campaign.target_pct;
  db.prepare('UPDATE campaigns SET progress_pct = ?, completed = ? WHERE id = ?')
    .run(progressPct, crossedThreshold ? 1 : campaign.completed, campaign.id);

  let user = req.user;
  let bonus = null;
  if (crossedThreshold) {
    const xpDump = 400;
    let xp = user.xp + xpDump;
    let xpMax = user.xp_max;
    let level = user.level;
    let coins = user.coins + 150;
    while (xp >= xpMax) {
      xp -= xpMax;
      level += 1;
      xpMax = nextXpMax(level);
      coins += level * 10;
    }
    db.prepare('UPDATE users SET xp = ?, xp_max = ?, level = ?, coins = ? WHERE id = ?').run(xp, xpMax, level, coins, user.id);
    db.prepare('INSERT INTO milestones (user_id, title, description, icon) VALUES (?, ?, ?, ?)').run(
      user.id,
      `Campaign complete: ${campaign.title}`,
      `Reached ${campaign.target_pct}%+ completion`,
      'trophy'
    );
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    bonus = { xpDump, coinsAwarded: 150 };
  }

  const updated = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(campaign.id);
  res.json({ campaign: serializeCampaign(updated), bonus, user: serializeUser(user) });
});

module.exports = router;
