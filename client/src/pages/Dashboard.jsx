import React, { useEffect, useState } from 'react';
import { getStats } from '../api/completions';
import { getHabits } from '../api/habits';
import CompletionChart from '../components/CompletionChart';
import TopHabits from '../components/TopHabits';
import LoadingSpinner from '../components/LoadingSpinner';
import styles from './Dashboard.module.css';

function StatCard({ label, value, sub, accent }) {
  return (
    <div className={styles.statCard}>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue} style={accent ? { color: 'var(--accent)' } : {}}>{value}</p>
      {sub && <p className={styles.statSub}>{sub}</p>}
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [s, h] = await Promise.all([getStats(30), getHabits()]);
        setStats(s);
        setHabits(h);
      } catch (err) {
        setError('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className={styles.error}>{error}</div>;

  const longestStreak = habits.length > 0 ? Math.max(...habits.map((h) => h.longestStreak)) : 0;
  const bestHabit = habits.find((h) => h.longestStreak === longestStreak);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>Your habit stats at a glance</p>
      </div>

      <div className={styles.statGrid}>
        <StatCard label="Today's rate" value={`${stats.todayRate}%`} sub={`${stats.todayCompletions} of ${stats.habitCount} habits`} accent />
        <StatCard label="Active habits" value={stats.habitCount} />
        <StatCard label="Total completions" value={stats.totalCompletions.toLocaleString()} />
        <StatCard label="Best streak ever" value={`${longestStreak}d`} sub={bestHabit?.name || ''} />
      </div>

      <CompletionChart chartData={stats.chartData} />

      {habits.length > 0 && (
        <div className={styles.section}>
          <TopHabits habits={habits} />
        </div>
      )}

      {habits.length === 0 && (
        <div className={styles.empty}>
          <p>Create some habits on the Today page to see your stats here.</p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;