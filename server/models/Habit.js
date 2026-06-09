const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Habit name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    emoji: {
      type: String,
      default: '⚡',
      maxlength: [10, 'Emoji too long'],
    },
    frequency: {
      type: String,
      enum: ['daily'],
      default: 'daily',
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

habitSchema.index({ userId: 1, isArchived: 1 });

module.exports = mongoose.model('Habit', habitSchema);