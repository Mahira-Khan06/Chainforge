import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getHistory } from '../api/completions';
import CalendarHeatmap from '../components/CalendarHeatmap';
import LoadingSpinner from '../components/LoadingSpinner';
import HabitIcon from '../components/HabitIcon';
import styles from './HabitDetail.module.css';

function HabitDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const result = await getHistory(id);
        setData(result);
      } catch (err) {
        setError('Failed to load habit details');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!data) return null;

  const { habit, dates, currentStreak, longestStreak, totalCompletions } = data;

  const firstDate = dates.length > 0
    ? new Date(dates[dates.length - 1]).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'No completions yet';

  return (
    <div className={styles.page}>
      {/* Back button */}
      <button className={styles.backBtn} onClick={() => navigate(-1)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
        Back
      </button>

      {/* Header */}
      <div className={styles.header}>
        <span className={styles.emoji}>
          <HabitIcon icon={habit.emoji} size={40} color="var(--accent)" />
        </span>
        <div>
          <h1 className={styles.name}>{habit.name}</h1>
          <p className={styles.since}>Tracking since {firstDate}</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className={styles.statGrid}>
        <div className={styles.statCard}>
          <p className={styles.statLabel}>Current streak</p>
          <p className={styles.statValue} style={{ color: 'var(--accent)' }}>
            {currentStreak}
            <span className={styles.statUnit}>d</span>
          </p>
        </div>
        <div className={styles.statCard}>
          <p className={styles.statLabel}>Longest streak</p>
          <p className={styles.statValue}>
            {longestStreak}
            <span className={styles.statUnit}>d</span>
          </p>
        </div>
        <div className={styles.statCard}>
          <p className={styles.statLabel}>Total completions</p>
          <p className={styles.statValue}>{totalCompletions}</p>
        </div>
      </div>

      {/* Heatmap */}
      <div className={styles.heatmapSection}>
        <h2 className={styles.sectionTitle}>Completion history</h2>
        <CalendarHeatmap dates={dates} />
      </div>
    </div>
  );
}

export default HabitDetail;