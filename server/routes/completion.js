const express = require('express');
const Completion = require('../models/Completion');
const Habit = require('../models/Habit');
const { protect } = require('../middleware/authMiddleware');
const { todayString, calculateCurrentStreak, calculateLongestStreak } = require('../utils/streakUtils');

const router = express.Router();
router.use(protect);

// GET /api/completions/today
// Returns the set of habitIds the user has completed today
router.get('/today', async (req, res) => {
  try {
    const today = todayString();
    const completions = await Completion.find({ userId: req.user.id, date: today }).select('habitId');
    const completedIds = completions.map((c) => c.habitId.toString());
    res.json({ date: today, completedIds });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch today\'s completions' });
  }
});

// GET /api/completions/stats
// Dashboard stats: total completions, today's rate, last-N-days chart data
router.get('/stats', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const windowDays = Math.min(Number(days), 90); // cap at 90

    const habits = await Habit.find({ userId: req.user.id, isArchived: false });
    const today = todayString();

    // Build a date array for the window
    const dateRange = [];
    for (let i = windowDays - 1; i >= 0; i--) {
      const d = new Date(today + 'T12:00:00');
      d.setDate(d.getDate() - i);
      dateRange.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      );
    }

    // Fetch all completions in the window
    const startDate = dateRange[0];
    const completions = await Completion.find({
      userId: req.user.id,
      date: { $gte: startDate, $lte: today },
    });

    const habitCount = habits.length;

    // Per-day completion counts for the chart
    const chartData = dateRange.map((date) => {
      const dayCompletions = completions.filter((c) => c.date === date).length;
      const rate = habitCount > 0 ? Math.round((dayCompletions / habitCount) * 100) : 0;
      return { date, completions: dayCompletions, rate };
    });

    // Today's completion rate
    const todayCompletions = completions.filter((c) => c.date === today).length;
    const todayRate = habitCount > 0 ? Math.round((todayCompletions / habitCount) * 100) : 0;

    // Total completions ever
    const totalCompletions = await Completion.countDocuments({ userId: req.user.id });

    res.json({
      habitCount,
      todayRate,
      todayCompletions,
      totalCompletions,
      chartData,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// GET /api/completions/:habitId
// Full completion history for one habit (for the heatmap)
router.get('/:habitId', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.habitId, userId: req.user.id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const completions = await Completion.find({
      habitId: req.params.habitId,
      userId: req.user.id,
    })
      .sort({ date: -1 })
      .select('date -_id');

    const dates = completions.map((c) => c.date);
    const currentStreak = calculateCurrentStreak(dates);
    const longestStreak = calculateLongestStreak(dates);

    res.json({
      habit,
      dates,
      currentStreak,
      longestStreak,
      totalCompletions: dates.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch habit history' });
  }
});

// POST /api/completions
// Log a completion for today
router.post('/', async (req, res) => {
  try {
    const { habitId } = req.body;
    if (!habitId) return res.status(400).json({ message: 'habitId is required' });

    // Verify the habit belongs to this user
    const habit = await Habit.findOne({ _id: habitId, userId: req.user.id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const today = todayString();

    const completion = await Completion.create({
      habitId,
      userId: req.user.id,
      date: today,
    });

    res.status(201).json(completion);
  } catch (err) {
    // Duplicate key = already checked in today
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Already completed today' });
    }
    res.status(500).json({ message: 'Failed to log completion' });
  }
});

// DELETE /api/completions/:habitId/today
// Uncheck a habit for today
router.delete('/:habitId/today', async (req, res) => {
  try {
    const today = todayString();
    const result = await Completion.findOneAndDelete({
      habitId: req.params.habitId,
      userId: req.user.id,
      date: today,
    });

    if (!result) return res.status(404).json({ message: 'No completion found for today' });

    res.json({ message: 'Completion removed' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove completion' });
  }
});

module.exports = router;