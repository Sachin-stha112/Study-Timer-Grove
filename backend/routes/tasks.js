const express = require('express');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/tasks
router.get('/', async (req, res) => {
  const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ tasks });
});

// POST /api/tasks
router.post('/', async (req, res) => {
  try {
    const { title, estimatedPomodoros } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }
    const task = await Task.create({
      user: req.userId,
      title: title.trim(),
      estimatedPomodoros: estimatedPomodoros || 1,
    });
    await Activity.create({
      user: req.userId,
      type: 'task_added',
      message: `Added task "${task.title}"`,
    });
    res.status(201).json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Could not create task', error: err.message });
  }
});

// PATCH /api/tasks/:id
router.patch('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const { title, completed, estimatedPomodoros, incrementPomodoro } = req.body;
    if (title !== undefined) task.title = title;
    if (estimatedPomodoros !== undefined) task.estimatedPomodoros = estimatedPomodoros;
    if (incrementPomodoro) task.pomodorosCompleted += 1;

    const wasCompleted = task.completed;
    if (completed !== undefined) task.completed = completed;

    await task.save();

    if (completed === true && !wasCompleted) {
      await Activity.create({
        user: req.userId,
        type: 'task_completed',
        message: `Completed task "${task.title}"`,
      });
    }

    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Could not update task', error: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    await Activity.create({
      user: req.userId,
      type: 'task_deleted',
      message: `Deleted task "${task.title}"`,
    });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete task', error: err.message });
  }
});

module.exports = router;
