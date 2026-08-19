const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['focus', 'short_break', 'long_break'], required: true },
    durationMinutes: { type: Number, required: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    completedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', SessionSchema);
