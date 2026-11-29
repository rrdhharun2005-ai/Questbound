const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeCourse, serializeMilestone } = require('../utils/serialize');

const router = express.Router();

function pctToGpa(pct) {
  if (pct >= 93) return 4.0;
  if (pct >= 90) return 3.7;
  if (pct >= 87) return 3.3;
  if (pct >= 83) return 3.0;
  if (pct >= 80) return 2.7;
  if (pct >= 77) return 2.3;
  if (pct >= 73) return 2.0;
  if (pct >= 70) return 1.7;
  if (pct >= 65) return 1.3;
  if (pct >= 60) return 1.0;
  return 0.0;
}

function pctToLetter(pct) {
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A-';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B-';
  if (pct >= 77) return 'C+';
  if (pct >= 70) return 'C';
  if (pct >= 60) return 'D';
  return 'F';
}

// GET /api/records/courses - Fetch all courses and calculate GPA (Clean slate for new users)
router.get('/courses', requireAuth, (req, res) => {
  let courses = db.prepare('SELECT * FROM courses WHERE user_id = ?').all(req.user.id);

  // Only seed demo courses for demo hero account
  if (courses.length === 0 && (req.user.email === 'hero@codex.app' || req.user.email === 'scholar@arcanum.edu')) {
    const seed = [
      { name: 'Data Structures & Algorithms', grade: 'A', current_pct: 94, credits: 4, final_weight: 0.3 },
      { name: 'Organic Chemistry II', grade: 'B+', current_pct: 88, credits: 4, final_weight: 0.3 },
      { name: 'Linear Algebra & Matrix Theory', grade: 'A', current_pct: 95, credits: 3, final_weight: 0.3 },
      { name: 'World History: Modern Civilizations', grade: 'B', current_pct: 84, credits: 3, final_weight: 0.3 },
      { name: 'Philosophy: Ethics of AI', grade: 'A-', current_pct: 90, credits: 3, final_weight: 0.3 },
    ];
    const insert = db.prepare('INSERT INTO courses (user_id, name, grade, current_pct, credits, final_weight) VALUES (?, ?, ?, ?, ?, ?)');
    seed.forEach(c => insert.run(req.user.id, c.name, c.grade, c.current_pct, c.credits, c.final_weight));
    courses = db.prepare('SELECT * FROM courses WHERE user_id = ?').all(req.user.id);
  }

  let totalQualityPoints = 0;
  let totalCredits = 0;

  const withGrades = courses.map(c => {
    const letter = pctToLetter(c.current_pct);
    const gpaVal = pctToGpa(c.current_pct);
    totalQualityPoints += gpaVal * (c.credits || 4);
    totalCredits += (c.credits || 4);
    return {
      ...serializeCourse(c),
      letter,
      gpaPoints: gpaVal,
    };
  });

  const gpa = totalCredits > 0 ? (totalQualityPoints / totalCredits).toFixed(2) : null;

  res.json({
    courses: withGrades,
    gpa: gpa ? parseFloat(gpa) : null,
    standing: gpa ? (parseFloat(gpa) >= 3.7 ? "High Honours · Dean's List Tier" : "Good Academic Standing") : "No courses added yet",
    totalCredits,
  });
});

// POST /api/records/courses - Add course entered by user
router.post('/courses', requireAuth, (req, res) => {
  const { name, currentPct = 90, credits = 3, finalWeight = 0.3 } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  const grade = pctToLetter(currentPct);
  const info = db
    .prepare('INSERT INTO courses (user_id, name, grade, current_pct, credits, final_weight) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.user.id, name, grade, currentPct, credits, finalWeight);

  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ course: serializeCourse(course) });
});

// DELETE /api/records/courses/:id
router.delete('/courses/:id', requireAuth, (req, res) => {
  const info = db.prepare('DELETE FROM courses WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Course not found' });
  res.status(204).end();
});

// POST /api/records/whatif - Calculate "What-If" final exam projection
router.post('/whatif', requireAuth, (req, res) => {
  const { currentPct = 88, targetFinalPct, courseId } = req.body;
  if (targetFinalPct === undefined) return res.status(400).json({ error: 'targetFinalPct is required' });

  let weight = 0.3;
  let baseScore = parseFloat(currentPct);

  if (courseId) {
    const course = db.prepare('SELECT * FROM courses WHERE id = ? AND user_id = ?').get(courseId, req.user.id);
    if (course) {
      weight = course.final_weight || 0.3;
      baseScore = course.current_pct;
    }
  }

  const projected = parseFloat((baseScore * (1 - weight) + parseFloat(targetFinalPct) * weight).toFixed(1));
  const letter = pctToLetter(projected);

  res.json({
    currentScore: baseScore,
    targetFinalPct: parseFloat(targetFinalPct),
    projectedPct: projected,
    projectedLetter: letter,
    weight,
    message: `Scoring ${targetFinalPct}% on the final projects a course score of ${projected}% (${letter}).`
  });
});

// GET /api/records/milestones
router.get('/milestones', requireAuth, (req, res) => {
  let rows = db.prepare('SELECT * FROM milestones WHERE user_id = ? ORDER BY achieved_at DESC').all(req.user.id);
  
  if (rows.length === 0 && (req.user.email === 'hero@codex.app' || req.user.email === 'scholar@arcanum.edu')) {
    const seed = [
      { title: "Dean's List of High Honours", description: 'Achieved 3.7+ CGPA in semester', icon: 'trophy' },
      { title: 'Major Capstone Project Submitted', description: 'Verified submission with bonus +250 XP', icon: 'star' },
      { title: '50-Day Unbroken Habit Streak', description: 'Unlocked the Sage Class Path', icon: 'flame' },
      { title: 'LeetCode 100 Medium Problems', description: 'Coding mastery milestone', icon: 'code' },
    ];
    const insert = db.prepare('INSERT INTO milestones (user_id, title, description, icon) VALUES (?, ?, ?, ?)');
    seed.forEach(m => insert.run(req.user.id, m.title, m.description, m.icon));
    rows = db.prepare('SELECT * FROM milestones WHERE user_id = ? ORDER BY achieved_at DESC').all(req.user.id);
  }

  res.json({ milestones: rows.map(serializeMilestone) });
});

// POST /api/records/milestones
router.post('/milestones', requireAuth, (req, res) => {
  const { title, description = '', icon = 'star' } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });

  const info = db
    .prepare('INSERT INTO milestones (user_id, title, description, icon) VALUES (?, ?, ?, ?)')
    .run(req.user.id, title, description, icon);
  
  const m = db.prepare('SELECT * FROM milestones WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ milestone: serializeMilestone(m) });
});

module.exports = router;
