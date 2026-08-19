const express = require('express');
const Session = require('../models/Session');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const ACTIVITY_TYPE_BY_SESSION = {
  focus: 'focus_completed',
  short_break: 'short_break_completed',
  long_break: 'long_break_completed',
};

// POST /api/sessions -> log a completed pomodoro/break session
router.post('/', async (req, res) => {
  try {
    const { type, durationMinutes, task } = req.body;
    if (!['focus', 'short_break', 'long_break'].includes(type)) {
      return res.status(400).json({ message: 'Invalid session type' });
    }
    if (!durationMinutes || durationMinutes <= 0) {
      return res.status(400).json({ message: 'durationMinutes must be a positive number' });
    }

    const session = await Session.create({
      user: req.userId,
      type,
      durationMinutes,
      task: task || null,
    });

    await Activity.create({
      user: req.userId,
      type: ACTIVITY_TYPE_BY_SESSION[type],
      message:
        type === 'focus'
          ? `Completed a ${durationMinutes}-minute focus session`
          : `Completed a ${durationMinutes}-minute ${type === 'short_break' ? 'short' : 'long'} break`,
    });

    res.status(201).json({ session });
  } catch (err) {
    res.status(500).json({ message: 'Could not log session', error: err.message });
  }
});

// GET /api/sessions/recent
router.get('/recent', async (req, res) => {
  const sessions = await Session.find({ user: req.userId }).sort({ completedAt: -1 }).limit(50);
  res.json({ sessions });
});

// GET /api/sessions/stats/daily?days=14 -> focus minutes per day, most recent N days
router.get('/stats/daily', async (req, res) => {
  const days = Math.min(parseInt(req.query.days) || 14, 90);
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const sessions = await Session.find({
    user: req.userId,
    type: 'focus',
    completedAt: { $gte: since },
  });

  const byDay = {};
  for (const s of sessions) {
    const key = s.completedAt.toISOString().slice(0, 10);
    byDay[key] = (byDay[key] || 0) + s.durationMinutes;
  }

  const result = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    result.push({ date: key, minutes: byDay[key] || 0 });
  }

  res.json({ days: result });
});

// GET /api/sessions/stats/heatmap?months=6 -> minutes per day for a GitHub-style heatmap
router.get('/stats/heatmap', async (req, res) => {
  const months = Math.min(parseInt(req.query.months) || 6, 12);
  const since = new Date();
  since.setMonth(since.getMonth() - months);
  since.setHours(0, 0, 0, 0);

  const sessions = await Session.find({
    user: req.userId,
    type: 'focus',
    completedAt: { $gte: since },
  });

  const byDay = {};
  for (const s of sessions) {
    const key = s.completedAt.toISOString().slice(0, 10);
    byDay[key] = (byDay[key] || 0) + s.durationMinutes;
  }

  res.json({ since: since.toISOString().slice(0, 10), minutesByDay: byDay });
});

// GET /api/sessions/stats/summary -> totals for profile cards
router.get('/stats/summary', async (req, res) => {
  const sessions = await Session.find({ user: req.userId, type: 'focus' });
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthMinutes = sessions
    .filter((s) => s.completedAt >= startOfMonth)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const weekMinutes = sessions
    .filter((s) => s.completedAt >= startOfWeek)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const todayMinutes = sessions
    .filter((s) => s.completedAt >= startOfDay)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  res.json({
    totalMinutes,
    monthMinutes,
    weekMinutes,
    todayMinutes,
    totalSessions: sessions.length,
  });
});

module.exports = router;
