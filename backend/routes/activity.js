const express = require('express');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/activity?limit=30
router.get('/', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 30, 100);
  const activity = await Activity.find({ user: req.userId }).sort({ createdAt: -1 }).limit(limit);
  res.json({ activity });
});

module.exports = router;
