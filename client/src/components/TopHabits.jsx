import React from 'react';
import { useNavigate } from 'react-router-dom';
import HabitIcon from './HabitIcon';
import styles from './TopHabits.module.css';

function TopHabits({ habits }) {
  const navigate = useNavigate();

  const sorted = [...habits]
    .sort((a, b) => b.currentStreak - a.currentStreak)
    .slice(0, 5);

  if (sorted.length === 0) return null;

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Top streaks</h3>

      <div className={styles.list}>
        {sorted.map((habit, i) => (
          <div
            key={habit._id}
            className={styles.row}
            onClick={() => navigate(`/habit/${habit._id}`)}
          >
            <span className={styles.rank}>{i + 1}</span>

            <span className={styles.emoji}>
              <HabitIcon icon={habit.emoji} size={16} />
            </span>

            <span className={styles.name}>{habit.name}</span>

            <div className={styles.streakBadge}>
              <img
                src={`${process.env.PUBLIC_URL}/streak.png`}
                alt="Streak"
                className={styles.streakIcon}
              />
              <span className={styles.streakNum}>
                {habit.currentStreak}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TopHabits;