/**
 * streakUtils.js
 *
 * Pure functions for calculating habit streaks from an array of "YYYY-MM-DD" strings.
 * Dates are stored as strings to avoid timezone issues.
 *
 * All functions operate on arrays sorted NEWEST FIRST.
 */

/**
 * Returns today's date as a "YYYY-MM-DD" string in local time.
 */
function todayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Given a "YYYY-MM-DD" string, returns the previous day as a "YYYY-MM-DD" string.
 */
function yesterday(dateStr) {
  const d = new Date(dateStr + 'T12:00:00'); // noon avoids DST edge cases
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * calculateCurrentStreak
 *
 * Counts how many consecutive days ending today (or yesterday, in case the user
 * hasn't checked in yet today) the habit was completed.
 *
 * @param {string[]} completionDates - sorted newest-first "YYYY-MM-DD" strings
 * @returns {number} current streak count
 */
function calculateCurrentStreak(completionDates) {
  if (!completionDates || completionDates.length === 0) return 0;

  // De-duplicate (safety net — DB unique index should prevent dupes)
  const unique = [...new Set(completionDates)].sort().reverse();

  const today = todayString();
  const yesterdayStr = yesterday(today);

  // Streak can only be active if user checked in today or yesterday
  if (unique[0] !== today && unique[0] !== yesterdayStr) return 0;

  let streak = 0;
  let checkDate = unique[0]; // start from the most recent completion

  for (const date of unique) {
    if (date === checkDate) {
      streak++;
      checkDate = yesterday(checkDate);
    } else {
      break; // gap found — streak ends
    }
  }

  return streak;
}

/**
 * calculateLongestStreak
 *
 * Finds the longest run of consecutive days in the entire completion history.
 *
 * @param {string[]} completionDates - sorted newest-first "YYYY-MM-DD" strings
 * @returns {number} longest streak ever
 */
function calculateLongestStreak(completionDates) {
  if (!completionDates || completionDates.length === 0) return 0;

  // Sort oldest-first for this pass
  const sorted = [...new Set(completionDates)].sort();

  let longest = 1;
  let current = 1;

  for (let i = 1; i < sorted.length; i++) {
    const expected = yesterday(sorted[i]); // what the day before sorted[i] should be
    if (sorted[i - 1] === expected) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }

  return longest;
}

/**
 * getCompletionRate
 *
 * What percentage of days in the last N days was this habit completed?
 *
 * @param {string[]} completionDates - any order, "YYYY-MM-DD" strings
 * @param {number} days - window size (default 30)
 * @returns {number} 0–100
 */
function getCompletionRate(completionDates, days = 30) {
  if (!completionDates || completionDates.length === 0) return 0;

  const dateSet = new Set(completionDates);
  const today = todayString();
  let count = 0;

  for (let i = 0; i < days; i++) {
    const d = new Date(today + 'T12:00:00');
    d.setDate(d.getDate() - i);
    const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (dateSet.has(str)) count++;
  }

  return Math.round((count / days) * 100);
}

module.exports = { calculateCurrentStreak, calculateLongestStreak, getCompletionRate, todayString };