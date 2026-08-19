const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
    pomodorosCompleted: { type: Number, default: 0 },
    estimatedPomodoros: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', TaskSchema);
