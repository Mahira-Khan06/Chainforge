const express = require('express');
const Habit = require('../models/Habit');
const Completion = require('../models/Completion');
const { protect } = require('../middleware/authMiddleware');
const { calculateCurrentStreak, calculateLongestStreak } = require('../utils/streakUtils');

const router = express.Router();
router.use(protect);

// GET /api/habits
router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user.id, isArchived: false }).sort({ createdAt: 1 });

    const habitsWithStreaks = await Promise.all(
      habits.map(async (habit) => {
        const completions = await Completion.find({ habitId: habit._id, userId: req.user.id })
          .sort({ date: -1 })
          .select('date -_id');
        const dates = completions.map((c) => c.date);
        return {
          ...habit.toObject(),
          currentStreak: calculateCurrentStreak(dates),
          longestStreak: calculateLongestStreak(dates),
          totalCompletions: dates.length,
        };
      })
    );

    res.json(habitsWithStreaks);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch habits' });
  }
});

// POST /api/habits
router.post('/', async (req, res) => {
  try {
    const { name, emoji } = req.body;
    if (!name || !name.trim())
      return res.status(400).json({ message: 'Habit name is required' });

    const habit = await Habit.create({ userId: req.user.id, name: name.trim(), emoji: emoji || '⚡' });
    res.status(201).json({ ...habit.toObject(), currentStreak: 0, longestStreak: 0, totalCompletions: 0 });
  } catch (err) {
    if (err.name === 'ValidationError')
      return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
    res.status(500).json({ message: 'Failed to create habit' });
  }
});

// PUT /api/habits/:id
router.put('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user.id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const { name, emoji } = req.body;
    if (name) habit.name = name.trim();
    if (emoji !== undefined) habit.emoji = emoji;
    await habit.save();
    res.json(habit);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update habit' });
  }
});

// DELETE /api/habits/:id
router.delete('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user.id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    await Completion.deleteMany({ habitId: habit._id });
    await Habit.findByIdAndDelete(habit._id);
    res.json({ message: 'Habit deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete habit' });
  }
});

module.exports = router;