const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with that email already exists' });
    }

    const palette = ['#2f674f', '#3f8a68', '#8fd9b6', '#1f4c3a'];
    const avatarColor = palette[Math.floor(Math.random() * palette.length)];

    const user = await User.create({ name, email, password, avatarColor });
    await Activity.create({
      user: user._id,
      type: 'signup',
      message: `${user.name} created an account`,
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: 'Signup failed', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    await Activity.create({
      user: user._id,
      type: 'login',
      message: `${user.name} logged in`,
    });

    const token = signToken(user._id);
    res.json({ token, user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: user.toSafeObject() });
});

// PUT /api/auth/settings
router.put('/settings', auth, async (req, res) => {
  try {
    const { focusMinutes, shortBreakMinutes, longBreakMinutes, roundsBeforeLongBreak, soundEnabled, alarmSound } =
      req.body;

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (focusMinutes !== undefined) user.settings.focusMinutes = focusMinutes;
    if (shortBreakMinutes !== undefined) user.settings.shortBreakMinutes = shortBreakMinutes;
    if (longBreakMinutes !== undefined) user.settings.longBreakMinutes = longBreakMinutes;
    if (roundsBeforeLongBreak !== undefined) user.settings.roundsBeforeLongBreak = roundsBeforeLongBreak;
    if (soundEnabled !== undefined) user.settings.soundEnabled = soundEnabled;
    if (alarmSound !== undefined) user.settings.alarmSound = alarmSound;

    await user.save();
    await Activity.create({
      user: user._id,
      type: 'settings_updated',
      message: `${user.name} updated timer settings`,
    });

    res.json({ user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: 'Could not update settings', error: err.message });
  }
});

module.exports = router;
