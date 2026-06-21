import React from 'react';
import { useNavigate } from 'react-router-dom';
import HabitIcon from './HabitIcon';
import styles from './HabitCard.module.css';

function HabitCard({ habit, completed, onToggle, onEdit, onDelete }) {
  const navigate = useNavigate();

  const handleToggle = (e) => { e.stopPropagation(); onToggle(habit._id); };
  const handleEdit = (e) => { e.stopPropagation(); onEdit(habit); };
  const handleDelete = (e) => { e.stopPropagation(); onDelete(habit._id); };

  return (
    <div
      className={`${styles.card} ${completed ? styles.completed : ''}`}
      onClick={() => navigate(`/habit/${habit._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/habit/${habit._id}`)}
    >
      <div className={styles.left}>
        <button
          className={`${styles.checkbox} ${completed ? styles.checked : ''}`}
          onClick={handleToggle}
          aria-label={completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {completed && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M2 6l3 3 5-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        <div className={styles.info}>
          <div className={styles.name}>
            <span className={styles.emoji}>
              <HabitIcon icon={habit.emoji} size={18} />
            </span>

            <span className={completed ? styles.nameTextDone : styles.nameText}>
              {habit.name}
            </span>
          </div>

          {habit.currentStreak > 0 && (
            <div className={styles.streak}>
              <img
                src={`${process.env.PUBLIC_URL}/streak.png`}
                alt="Streak"
                className={styles.streakIcon}
              />
              <span>{habit.currentStreak} day streak</span>
            </div>
          )}
        </div>
      </div>

      <div className={styles.right} onClick={(e) => e.stopPropagation()}>
        <button
          className={styles.iconBtn}
          onClick={handleEdit}
          title="Edit"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>

        <button
          className={`${styles.iconBtn} ${styles.deleteBtn}`}
          onClick={handleDelete}
          title="Delete"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6M9 6V4h6v2" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default HabitCard;