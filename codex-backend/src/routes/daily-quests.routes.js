const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeDailyQuest, serializeUser } = require('../utils/serialize');
const { computeCompletionGains, computeCompletionDeductions } = require('../utils/xp');

const router = express.Router();

// GET /api/daily-quests - Fetch all daily habits, auto-resetting for new days
router.get('/', requireAuth, (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  let quests = db.prepare('SELECT * FROM daily_quests WHERE user_id = ? ORDER BY id ASC').all(req.user.id);

  // Only seed demo daily quests for the demo hero account
  if (quests.length === 0 && (req.user.email === 'hero@codex.app' || req.user.email === 'scholar@arcanum.edu')) {
    const seed = [
      { title: 'Solve 1 Medium LeetCode Coding Problem', stat: 'INT', xp: 45, coins: 20, done: 1, type: 'timer', tag: 'Coding' },
      { title: 'Gym Workout (Chest & Triceps Push Split)', stat: 'STR', xp: 50, coins: 25, done: 1, type: 'log', tag: 'Fitness' },
      { title: '15m Stoic Meditation & Evening Journaling', stat: 'RES', xp: 35, coins: 15, done: 1, type: 'check', tag: 'Mindfulness' },
      { title: 'Review Organic Chemistry Reaction Mechanisms', stat: 'INT', xp: 40, coins: 20, done: 0, type: 'timer', tag: 'Academics' },
      { title: '2km Evening Cadence Run', stat: 'AGI', xp: 40, coins: 15, done: 0, type: 'check', tag: 'Athletics' },
    ];
    const insert = db.prepare('INSERT INTO daily_quests (user_id, title, stat, xp, coins, done, type, tag, last_completed_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    seed.forEach(q => insert.run(req.user.id, q.title, q.stat, q.xp, q.coins, q.done, q.type, q.tag, q.done ? today : null));
    quests = db.prepare('SELECT * FROM daily_quests WHERE user_id = ? ORDER BY id ASC').all(req.user.id);
  }

  // Daily reset check: if last_completed_date was before today, reset done to 0 for the new day
  // (Note: this is a new day start, NOT a user uncheck, so NO rewards are deducted)
  quests.forEach(q => {
    if (q.last_completed_date && q.last_completed_date !== today && q.done === 1) {
      db.prepare('UPDATE daily_quests SET done = 0 WHERE id = ?').run(q.id);
      q.done = 0;
    }
  });

  const total = quests.length;
  const doneCount = quests.filter(q => q.done).length;

  res.json({
    quests: quests.map(serializeDailyQuest),
    summary: {
      total,
      completed: doneCount,
      allDone: total > 0 && doneCount === total,
      progressPct: total > 0 ? Math.round((doneCount / total) * 100) : 0,
    }
  });
});

// POST /api/daily-quests - Create new daily habit ritual
router.post('/', requireAuth, (req, res) => {
  const { title, stat = 'INT', type = 'check', tag = 'Habit', xp = 40, coins = 20 } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });

  const info = db
    .prepare('INSERT INTO daily_quests (user_id, title, stat, type, tag, xp, coins, done) VALUES (?, ?, ?, ?, ?, ?, ?, 0)')
    .run(req.user.id, title, stat.toUpperCase(), type, tag, xp, coins);

  const quest = db.prepare('SELECT * FROM daily_quests WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ quest: serializeDailyQuest(quest) });
});

// POST /api/daily-quests/:id/toggle - Toggle completion status (with anti-exploit reward adjustments)
router.post('/:id/toggle', requireAuth, (req, res) => {
  const quest = db.prepare('SELECT * FROM daily_quests WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!quest) return res.status(404).json({ error: 'Daily quest not found' });

  const today = new Date().toISOString().slice(0, 10);
  const wasDone = Boolean(quest.done);
  const willBeDone = !wasDone;
  const lastCompletedDate = willBeDone ? today : null;

  db.prepare('UPDATE daily_quests SET done = ?, last_completed_date = ? WHERE id = ?')
    .run(willBeDone ? 1 : 0, lastCompletedDate, quest.id);

  let user = req.user;
  let gains = null;

  if (willBeDone) {
    // Award XP, coins, and +1 to corresponding discipline stat
    const g = computeCompletionGains(user, 'med', quest.stat, quest.xp, quest.coins, 1);
    db.prepare(`UPDATE users SET xp = ?, xp_max = ?, level = ?, coins = ?, ${g.statCol} = ? WHERE id = ?`)
      .run(g.xp, g.xpMax, g.level, g.coins, g.statValue, user.id);
    
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    gains = {
      xpGain: g.xpGain,
      coinsGain: g.coinsGain,
      stat: quest.stat,
      statGain: 1,
      leveledUp: g.leveledUp,
    };
  } else if (wasDone) {
    // Task was unchecked! Deduct the previously granted rewards to prevent infinite coin/XP farming
    const d = computeCompletionDeductions(user, 'med', quest.stat, quest.xp, quest.coins, 1);
    db.prepare(`UPDATE users SET xp = ?, xp_max = ?, level = ?, coins = ?, ${d.statCol} = ? WHERE id = ?`)
      .run(d.xp, d.xpMax, d.level, d.coins, d.statValue, user.id);

    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    gains = {
      xpDeduct: d.xpDeduct,
      coinsDeduct: d.coinsDeduct,
      stat: quest.stat,
      statDeduct: 1,
      isDeduction: true,
    };
  }

  const updatedQuest = db.prepare('SELECT * FROM daily_quests WHERE id = ?').get(quest.id);
  res.json({
    quest: serializeDailyQuest(updatedQuest),
    gains,
    user: serializeUser(user),
  });
});

// DELETE /api/daily-quests/:id
router.delete('/:id', requireAuth, (req, res) => {
  const info = db.prepare('DELETE FROM daily_quests WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Daily quest not found' });
  res.status(204).end();
});

module.exports = router;
