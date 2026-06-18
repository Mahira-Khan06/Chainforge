import { useState, useEffect, useCallback } from 'react';
import { getHabits, createHabit, updateHabit, deleteHabit } from '../api/habits';
import { getToday, logCompletion, removeCompletion } from '../api/completions';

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
      // 401 is handled by the axios interceptor (auto-redirect to /login)
      // Only show error for other failures
      if (err.response?.status !== 401) {
        setError(err.response?.data?.message || 'Failed to load habits. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addHabit = useCallback(async ({ name, emoji }) => {
    const newHabit = await createHabit({ name, emoji });
    setHabits((prev) => [...prev, newHabit]);
    return newHabit;
  }, []);

  const editHabit = useCallback(async (id, fields) => {
    const updated = await updateHabit(id, fields);
    setHabits((prev) => prev.map((h) => (h._id === id ? { ...h, ...updated } : h)));
    return updated;
  }, []);

  const removeHabit = useCallback(async (id) => {
    await deleteHabit(id);
    setHabits((prev) => prev.filter((h) => h._id !== id));
    setCompletedIds((prev) => prev.filter((c) => c !== id));
  }, []);

  const toggleCompletion = useCallback(async (habitId) => {
    const isCompleted = completedIds.includes(habitId);

    // Optimistic update — change UI immediately
    if (isCompleted) {
      setCompletedIds((prev) => prev.filter((id) => id !== habitId));
      try {
        await removeCompletion(habitId);
      } catch {
        // Rollback on failure
        setCompletedIds((prev) => [...prev, habitId]);
      }
    } else {
      setCompletedIds((prev) => [...prev, habitId]);
      try {
        await logCompletion(habitId);
      } catch (err) {
        // Rollback on failure (409 = already logged, safe to ignore)
        if (err.response?.status !== 409) {
          setCompletedIds((prev) => prev.filter((id) => id !== habitId));
        }
      }
    }
  }, [completedIds]);

  return {
    habits,
    completedIds,
    loading,
    error,
    fetchAll,
    addHabit,
    editHabit,
    removeHabit,
    toggleCompletion,
  };
}

export default useHabits;