const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeTask, serializeUser } = require('../utils/serialize');
const { computeCompletionGains, computeCompletionDeductions } = require('../utils/xp');

const router = express.Router();
const VALID_STATUS = ['todo', 'progress', 'submitted'];
const VALID_PRIORITY = ['high', 'med', 'low'];
const VALID_CAT = ['int', 'str', 'agi', 'res', 'dex'];

// Helper to compute countdown tag
function getCountdownMeta(dueStr) {
  if (!dueStr) return { text: 'No Due Date', urgency: 'ontrack' };
  const now = new Date();
  const due = new Date(dueStr);
  const diffHours = (due - now) / (1000 * 60 * 60);

  if (diffHours < 0) return { text: 'OVERDUE', urgency: 'urgent' };
  if (diffHours <= 24) return { text: `Due in ${Math.ceil(diffHours)}h`, urgency: 'urgent' };
  const diffDays = Math.ceil(diffHours / 24);
  if (diffDays <= 3) return { text: `Due in ${diffDays} days`, urgency: 'impending' };
  return { text: `Due in ${diffDays} days`, urgency: 'ontrack' };
}

// GET /api/tasks - Fetch all scheduled tasks / bounties
router.get('/', requireAuth, (req, res) => {
  let tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY due ASC, created_at DESC').all(req.user.id);

  // Only seed demo tasks for the demo hero account
  if (tasks.length === 0 && (req.user.email === 'hero@codex.app' || req.user.email === 'scholar@arcanum.edu')) {
    const seed = [
      { title: 'Calculus II Homework Problem Set 4', course: 'Calculus II', due: new Date(Date.now() + 86400000).toISOString().slice(0, 16), priority: 'high', cat: 'int', status: 'todo', is_boss: 0, xp: 85, coins: 45 },
      { title: 'Thermodynamics Physics Lab Report', course: 'Physics', due: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16), priority: 'high', cat: 'dex', status: 'progress', is_boss: 1, xp: 160, coins: 80 },
      { title: 'DSA Practice: Graph Dijkstra Analysis', course: 'DSA Practice', due: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 16), priority: 'med', cat: 'int', status: 'progress', is_boss: 0, xp: 65, coins: 30 },
      { title: 'Titration Acid-Base Lab Synthesis', course: 'Chemistry', due: new Date(Date.now() + 86400000 * 6).toISOString().slice(0, 16), priority: 'med', cat: 'dex', status: 'todo', is_boss: 0, xp: 70, coins: 35 },
      { title: 'HCI Capstone Final Prototype Submission', course: 'Project Lab', due: new Date(Date.now() - 3600000).toISOString().slice(0, 16), priority: 'high', cat: 'dex', status: 'submitted', is_boss: 1, xp: 250, coins: 120 },
    ];
    const insert = db.prepare('INSERT INTO tasks (user_id, title, course, tag, due, priority, cat, status, is_boss, xp, coins) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    seed.forEach(t => insert.run(req.user.id, t.title, t.course, t.course, t.due, t.priority, t.cat, t.status, t.is_boss, t.xp, t.coins));
    tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY due ASC, created_at DESC').all(req.user.id);
  }

  const serialized = tasks.map(t => ({
    ...serializeTask(t),
    countdown: getCountdownMeta(t.due),
  }));

  const grouped = { todo: [], progress: [], submitted: [] };
  serialized.forEach(t => grouped[t.status].push(t));

  const impending = serialized.filter(t => t.status !== 'submitted' && (t.countdown.urgency === 'urgent' || t.countdown.urgency === 'impending'));

  res.json({
    tasks: serialized,
    grouped,
    impending,
    count: serialized.length,
  });
});

// POST /api/tasks - Inscribe a new scheduled task / bounty
router.post('/', requireAuth, (req, res) => {
  const {
    title,
    course = 'General',
    tag,
    due = null,
    priority = 'med',
    cat = 'int',
    isBoss = false,
  } = req.body;

  if (!title) return res.status(400).json({ error: 'title is required' });
  if (!VALID_CAT.includes(cat.toLowerCase())) return res.status(400).json({ error: `cat must be one of ${VALID_CAT.join(', ')}` });
  if (!VALID_PRIORITY.includes(priority.toLowerCase())) return res.status(400).json({ error: `priority must be one of ${VALID_PRIORITY.join(', ')}` });

  const finalCourse = course || tag || 'General';
  const xp = isBoss ? 200 : priority === 'high' ? 90 : priority === 'med' ? 65 : 45;
  const coins = isBoss ? 100 : priority === 'high' ? 45 : priority === 'med' ? 30 : 20;

  const info = db
    .prepare('INSERT INTO tasks (user_id, title, course, tag, due, priority, cat, status, is_boss, xp, coins) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(req.user.id, title, finalCourse, finalCourse, due, priority.toLowerCase(), cat.toLowerCase(), 'todo', isBoss ? 1 : 0, xp, coins);

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({
    task: {
      ...serializeTask(task),
      countdown: getCountdownMeta(task.due),
    }
  });
});

// PATCH /api/tasks/:id - Advance or move task status (todo -> progress -> submitted) with reward anti-exploit
router.patch('/:id', requireAuth, (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { status, title, course, tag, due, priority, isBoss } = req.body;
  if (status && !VALID_STATUS.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${VALID_STATUS.join(', ')}` });
  }

  let gains = null;
  const wasSubmitted = task.status === 'submitted';
  const willBeSubmitted = status === 'submitted';
  const completedAt = willBeSubmitted ? new Date().toISOString() : (status && status !== 'submitted' ? null : task.completed_at);

  db.prepare(`
    UPDATE tasks SET
      status = COALESCE(?, status),
      title = COALESCE(?, title),
      course = COALESCE(?, course),
      tag = COALESCE(?, tag),
      due = COALESCE(?, due),
      priority = COALESCE(?, priority),
      is_boss = COALESCE(?, is_boss),
      completed_at = ?
    WHERE id = ?
  `).run(
    status || null,
    title || null,
    course || tag || null,
    tag || course || null,
    due || null,
    priority || null,
    isBoss !== undefined ? (isBoss ? 1 : 0) : null,
    completedAt,
    task.id
  );

  let user = req.user;
  if (!wasSubmitted && willBeSubmitted) {
    // Award XP, coins, and stat
    const priorityKey = task.is_boss ? 'boss' : task.priority;
    const g = computeCompletionGains(user, priorityKey, task.cat, task.xp, task.coins);
    
    db.prepare(`UPDATE users SET xp = ?, xp_max = ?, level = ?, coins = ?, ${g.statCol} = ? WHERE id = ?`)
      .run(g.xp, g.xpMax, g.level, g.coins, g.statValue, user.id);
    
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    gains = {
      xpGain: g.xpGain,
      coinsGain: g.coinsGain,
      statGain: g.statGain,
      cat: task.cat,
      leveledUp: g.leveledUp,
    };
  } else if (wasSubmitted && status && status !== 'submitted') {
    // Task was un-submitted / moved back! Deduct previously awarded rewards to prevent infinite farming
    const priorityKey = task.is_boss ? 'boss' : task.priority;
    const d = computeCompletionDeductions(user, priorityKey, task.cat, task.xp, task.coins);

    db.prepare(`UPDATE users SET xp = ?, xp_max = ?, level = ?, coins = ?, ${d.statCol} = ? WHERE id = ?`)
      .run(d.xp, d.xpMax, d.level, d.coins, d.statValue, user.id);

    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    gains = {
      xpDeduct: d.xpDeduct,
      coinsDeduct: d.coinsDeduct,
      statDeduct: d.statDeduct,
      cat: task.cat,
      isDeduction: true,
    };
  }

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(task.id);
  res.json({
    task: {
      ...serializeTask(updated),
      countdown: getCountdownMeta(updated.due),
    },
    gains,
    user: serializeUser(user),
  });
});

// DELETE /api/tasks/:id
router.delete('/:id', requireAuth, (req, res) => {
  const info = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
});

module.exports = router;
