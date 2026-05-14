import { useState, useEffect, useCallback } from 'react';
import { getHabits, createHabit, updateHabit, deleteHabit } from '../api/habits';
import { getToday, logCompletion, removeCompletion } from '../api/completions';

// useHabits — encapsulates all habit data fetching and mutation logic.
// Components just call the returned functions; they don't touch the API directly.
function useHabits() {
  const [habits, setHabits] = useState([]);
  const [completedIds, setCompletedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [habitsData, todayData] = await Promise.all([getHabits(), getToday()]);
      setHabits(habitsData);
      setCompletedIds(todayData.completedIds);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load habits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addHabit = useCallback(async ({ name, emoji }) => {
    const newHabit = await createHabit({ name, emoji });
    setHabits(prev => [...prev, newHabit]);
    return newHabit;
  }, []);

  const editHabit = useCallback(async (id, fields) => {
    const updated = await updateHabit(id, fields);
    setHabits(prev => prev.map(h => h._id === id ? { ...h, ...updated } : h));
    return updated;
  }, []);

  const removeHabit = useCallback(async (id) => {
    await deleteHabit(id);
    setHabits(prev => prev.filter(h => h._id !== id));
    setCompletedIds(prev => prev.filter(cid => cid !== id));
  }, []);

  const toggleCompletion = useCallback(async (habitId) => {
    const isCompleted = completedIds.includes(habitId);
    // Optimistic update — update UI immediately, roll back on error
    if (isCompleted) {
      setCompletedIds(prev => prev.filter(id => id !== habitId));
      try {
        await removeCompletion(habitId);
      } catch {
        setCompletedIds(prev => [...prev, habitId]); // rollback
      }
    } else {
      setCompletedIds(prev => [...prev, habitId]);
      try {
        await logCompletion(habitId);
      } catch {
        setCompletedIds(prev => prev.filter(id => id !== habitId)); // rollback
      }
    }
  }, [completedIds]);

  return { habits, completedIds, loading, error, fetchAll, addHabit, editHabit, removeHabit, toggleCompletion };
}

export default useHabits;