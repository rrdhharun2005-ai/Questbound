const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeEvent } = require('../utils/serialize');
const { computeCompletionGains, computeCompletionDeductions } = require('../utils/xp');

const router = express.Router();

// GET /api/calendar - Returns all schedule events, marked quizzes, AND scheduled task deadlines unified
router.get('/', requireAuth, (req, res) => {
  let events = db.prepare('SELECT * FROM calendar_events WHERE user_id = ? ORDER BY date ASC, time ASC').all(req.user.id);
  const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY due ASC').all(req.user.id);

  // Only seed demo events specifically for the demo hero account if empty
  if (events.length === 0 && (req.user.email === 'hero@codex.app' || req.user.email === 'scholar@arcanum.edu')) {
    const today = new Date();
    const formatDate = (offsetDays) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offsetDays);
      return d.toISOString().slice(0, 10);
    };

    const seed = [
      { title: 'Organic Chemistry II Mid-Quiz', course: 'Organic Chemistry II', date: formatDate(3), day: 'Wed', time: '14:00', cat: 'int', event_type: 'quiz', notes: 'Chapters 6-8 Mechanisms & Reactions' },
      { title: 'Data Structures Lab Exam', course: 'Data Structures', date: formatDate(8), day: 'Mon', time: '10:00', cat: 'int', event_type: 'quiz', notes: 'Graph Traversals & Binary Heaps' },
      { title: 'Data Structures Lecture', course: 'Data Structures', date: formatDate(0), day: 'Mon', time: '09:00', cat: 'int', event_type: 'lecture', notes: 'Lecture Hall B' },
      { title: 'Organic Chem Titration Lab', course: 'Chemistry', date: formatDate(1), day: 'Tue', time: '11:00', cat: 'dex', event_type: 'lab', notes: 'Lab Room 402' },
      { title: 'Gym — Push Hypertrophy Split', course: 'Fitness', date: formatDate(0), day: 'Mon', time: '17:00', cat: 'str', event_type: 'gym', notes: 'Bench Press, Overhead Press & Triceps' },
      { title: 'Morning Cadence Run', course: 'Athletics', date: formatDate(2), day: 'Wed', time: '08:00', cat: 'agi', event_type: 'gym', notes: '5km Interval Sprints' },
      { title: 'Deep Study Block: Calculus IV', course: 'Calculus', date: formatDate(4), day: 'Thu', time: '15:00', cat: 'int', event_type: 'study', notes: 'Grimoire Focus Session' },
    ];

    const insert = db.prepare('INSERT INTO calendar_events (user_id, title, course, date, day, time, cat, event_type, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    seed.forEach(e => insert.run(req.user.id, e.title, e.course, e.date, e.day, e.time, e.cat, e.event_type, e.notes));
    events = db.prepare('SELECT * FROM calendar_events WHERE user_id = ? ORDER BY date ASC, time ASC').all(req.user.id);
  }

  // Convert scheduled tasks into calendar items on their due dates
  const taskCalendarItems = tasks.filter(t => t.due).map(t => {
    const dueDate = t.due.slice(0, 10);
    const dueTime = t.due.includes('T') ? t.due.slice(11, 16) : '23:59';
    return {
      id: `task_${t.id}`,
      taskId: t.id,
      title: `[Due] ${t.title}`,
      course: t.course || t.tag || 'General',
      date: dueDate,
      day: new Date(dueDate).toLocaleDateString('en-US', { weekday: 'short' }),
      time: dueTime,
      cat: t.cat,
      eventType: t.is_boss ? 'boss_deadline' : 'deadline',
      priority: t.priority,
      status: t.status,
      isTask: true,
      notes: `Academic Bounty · ${t.priority.toUpperCase()} priority`,
    };
  });

  const allCalendarItems = [...events.map(serializeEvent), ...taskCalendarItems];
  const quizzes = allCalendarItems.filter(e => e.eventType === 'quiz' || e.eventType === 'exam');

  res.json({
    events: allCalendarItems,
    customEvents: events.map(serializeEvent),
    quizzes,
  });
});

// POST /api/calendar - Inscribe an event, quiz, or study slot on the schedule
router.post('/', requireAuth, (req, res) => {
  const {
    title,
    course = 'General',
    date = null,
    day = 'Wed',
    time = '09:00',
    cat = 'int',
    eventType = 'lecture',
    notes = ''
  } = req.body;

  if (!title) return res.status(400).json({ error: 'title is required' });

  const finalDate = date || (new Date().toISOString().slice(0, 10));
  const finalDay = day || (new Date(finalDate).toLocaleDateString('en-US', { weekday: 'short' }));

  const info = db
    .prepare('INSERT INTO calendar_events (user_id, title, course, date, day, time, cat, event_type, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(req.user.id, title, course, finalDate, finalDay, time, cat, eventType, notes);

  const event = db.prepare('SELECT * FROM calendar_events WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ event: serializeEvent(event) });
});

// DELETE /api/calendar/:id
router.delete('/:id', requireAuth, (req, res) => {
  const info = db.prepare('DELETE FROM calendar_events WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Calendar event not found' });
  res.status(204).end();
});

module.exports = router;
