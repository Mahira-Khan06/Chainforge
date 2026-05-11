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
    // Stored as a plain "YYYY-MM-DD" string — deliberately avoids timezone issues.
    // Querying "did user complete this today" is just a string equality check.
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
  },
  { timestamps: true }
);

// Enforce: one completion per habit per day per user
completionSchema.index({ habitId: 1, userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Completion', completionSchema);