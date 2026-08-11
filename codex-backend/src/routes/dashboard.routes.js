const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeUser, serializeDailyQuest, serializeTask, serializeCampaign } = require('../utils/serialize');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const u = req.user;
  const today = new Date().toISOString().slice(0, 10);

  // Daily habit quests
  const dailyQuests = db.prepare('SELECT * FROM daily_quests WHERE user_id = ? ORDER BY id ASC').all(u.id);

  // Impending scheduled bounties
  const dueTasks = db
    .prepare("SELECT * FROM tasks WHERE user_id = ? AND status != 'submitted' ORDER BY due ASC, created_at DESC LIMIT 4")
    .all(u.id);

  // Active goal campaign
  const activeCampaign = db
    .prepare('SELECT * FROM campaigns WHERE user_id = ? AND completed = 0 ORDER BY id DESC LIMIT 1')
    .get(u.id);

  res.json({
    user: serializeUser(u),
    dailyQuests: dailyQuests.map(serializeDailyQuest),
    dueTasks: dueTasks.map(serializeTask),
    activeCampaign: activeCampaign ? serializeCampaign(activeCampaign) : {
      title: 'Final Exams Campaign',
      deadline: '12 days remaining',
      targetPct: 80,
      progressPct: 68,
      completed: false,
    },
    familiar: {
      name: u.familiar_name,
      level: u.familiar_level,
      affinity: u.familiar_affinity,
      icon: u.familiar_icon,
    },
    stats: {
      INT: u.stat_int,
      STR: u.stat_str,
      AGI: u.stat_agi,
      RES: u.stat_res,
      DEX: u.stat_dex,
    }
  });
});

module.exports = router;
