const path = require('path');
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const onboardingRoutes = require('./routes/onboarding.routes');
const dailyQuestsRoutes = require('./routes/daily-quests.routes');
const taskRoutes = require('./routes/tasks.routes');
const calendarRoutes = require('./routes/calendar.routes');
const recordsRoutes = require('./routes/records.routes');
const characterRoutes = require('./routes/character.routes');
const familiarRoutes = require('./routes/familiar.routes');
const bazaarRoutes = require('./routes/bazaar.routes');
const timerRoutes = require('./routes/timer.routes');
const campaignRoutes = require('./routes/campaigns.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'codex-dark-fantasy-backend', version: '2.0.0' }));

app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/daily-quests', dailyQuestsRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/records', recordsRoutes);
app.use('/api/character', characterRoutes);
app.use('/api/familiar', familiarRoutes);
app.use('/api/bazaar', bazaarRoutes);
app.use('/api/timer', timerRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/dashboard', dashboardRoutes);

/* ------------------------------------------------------------------
   Frontend
   The app ships as a single index.html at the repository root, so the
   API server hands it out too: one origin, one command, no CORS.
   Every mount below is named explicitly rather than serving the repo
   root, because the root also contains codex-backend/data/codex.db
   (password hashes) and the Python venv, which must never be reachable
   over HTTP.
   ------------------------------------------------------------------ */
const ROOT = path.join(__dirname, '..', '..');
const sendIndex = (req, res) => res.sendFile(path.join(ROOT, 'index.html'));

app.get('/', sendIndex);
app.get('/index.html', sendIndex);
app.use('/assets', express.static(path.join(ROOT, 'assets')));
app.use('/landing', express.static(path.join(ROOT, 'codex-3d-landing')));

app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found in Codex Arcanum' }));
app.use((req, res) => res.status(404).type('text/plain').send('Not found'));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Grimoire Server Error' });
});

module.exports = app;
