const express = require('express');
const Completion = require('../models/Completion');
const Habit = require('../models/Habit');
const { protect } = require('../middleware/authMiddleware');
const { todayString, calculateCurrentStreak, calculateLongestStreak } = require('../utils/streakUtils');

const router = express.Router();
router.use(protect);

// GET /api/completions/today
router.get('/today', async (req, res) => {
  try {
    const today = todayString();
    const completions = await Completion.find({ userId: req.user.id, date: today }).select('habitId');
    res.json({ date: today, completedIds: completions.map((c) => c.habitId.toString()) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch today' });
  }
});

// GET /api/completions/stats?days=30
router.get('/stats', async (req, res) => {
  try {
    const windowDays = Math.min(Number(req.query.days) || 30, 90);
    const habits = await Habit.find({ userId: req.user.id, isArchived: false });
    const today = todayString();

    const dateRange = [];
    for (let i = windowDays - 1; i >= 0; i--) {
      const d = new Date(today + 'T12:00:00');
      d.setDate(d.getDate() - i);
      dateRange.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      );
    }

    const completions = await Completion.find({
      userId: req.user.id,
      date: { $gte: dateRange[0], $lte: today },
    });

    const habitCount = habits.length;
    const chartData = dateRange.map((date) => {
      const dayCompletions = completions.filter((c) => c.date === date).length;
      return {
        date,
        completions: dayCompletions,
        rate: habitCount > 0 ? Math.round((dayCompletions / habitCount) * 100) : 0,
      };
    });

    const todayCompletions = completions.filter((c) => c.date === today).length;
    const totalCompletions = await Completion.countDocuments({ userId: req.user.id });

    res.json({
      habitCount,
      todayRate: habitCount > 0 ? Math.round((todayCompletions / habitCount) * 100) : 0,
      todayCompletions,
      totalCompletions,
      chartData,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// GET /api/completions/:habitId
router.get('/:habitId', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.habitId, userId: req.user.id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const completions = await Completion.find({ habitId: req.params.habitId, userId: req.user.id })
      .sort({ date: -1 })
      .select('date -_id');
    const dates = completions.map((c) => c.date);

    res.json({
      habit,
      dates,
      currentStreak: calculateCurrentStreak(dates),
      longestStreak: calculateLongestStreak(dates),
      totalCompletions: dates.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch history' });
  }
});

// POST /api/completions
router.post('/', async (req, res) => {
  try {
    const { habitId } = req.body;
    if (!habitId) return res.status(400).json({ message: 'habitId is required' });

    const habit = await Habit.findOne({ _id: habitId, userId: req.user.id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const completion = await Completion.create({ habitId, userId: req.user.id, date: todayString() });
    res.status(201).json(completion);
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ message: 'Already completed today' });
    res.status(500).json({ message: 'Failed to log completion' });
  }
});

// DELETE /api/completions/:habitId/today
router.delete('/:habitId/today', async (req, res) => {
  try {
    const result = await Completion.findOneAndDelete({
      habitId: req.params.habitId,
      userId: req.user.id,
      date: todayString(),
    });
    if (!result) return res.status(404).json({ message: 'No completion found for today' });
    res.json({ message: 'Completion removed' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove completion' });
  }
});

module.exports = router;