function todayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function yesterday(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function calculateCurrentStreak(completionDates) {
  if (!completionDates || completionDates.length === 0) return 0;
  const unique = [...new Set(completionDates)].sort().reverse();
  const today = todayString();
  const yest = yesterday(today);
  if (unique[0] !== today && unique[0] !== yest) return 0;
  let streak = 0;
  let checkDate = unique[0];
  for (const date of unique) {
    if (date === checkDate) { streak++; checkDate = yesterday(checkDate); }
    else break;
  }
  return streak;
}

function calculateLongestStreak(completionDates) {
  if (!completionDates || completionDates.length === 0) return 0;
  const sorted = [...new Set(completionDates)].sort();
  let longest = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i - 1] === yesterday(sorted[i])) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

module.exports = { calculateCurrentStreak, calculateLongestStreak, todayString };