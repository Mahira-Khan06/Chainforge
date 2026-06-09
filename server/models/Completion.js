const mongoose = require('mongoose');

const completionSchema = new mongoose.Schema(
  {
    habitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Habit',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Stored as "YYYY-MM-DD" string — avoids timezone issues
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'],
    },
  },
  { timestamps: true }
);

// One completion per habit per user per day — enforced at DB level
completionSchema.index({ habitId: 1, userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Completion', completionSchema);