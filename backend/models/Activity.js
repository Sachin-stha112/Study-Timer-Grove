const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'signup',
        'login',
        'task_added',
        'task_completed',
        'task_deleted',
        'focus_completed',
        'short_break_completed',
        'long_break_completed',
        'settings_updated',
      ],
      required: true,
    },
    message: { type: String, required: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', ActivitySchema);
