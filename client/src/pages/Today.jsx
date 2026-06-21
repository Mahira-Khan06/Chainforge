import React, { useState } from 'react';
import useHabits from '../hooks/useHabits';
import useAuth from '../hooks/useAuth';
import HabitCard from '../components/HabitCard';
import HabitModal from '../components/HabitModal';
import styles from './Today.module.css';

function Today() {
  const { user } = useAuth();
  const { habits, completedIds, loading, error, addHabit, editHabit, removeHabit, toggleCompletion } = useHabits();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const completionRate = habits.length > 0 ? Math.round((completedIds.length / habits.length) * 100) : 0;

  const handleEdit = (habit) => { setEditingHabit(habit); setModalOpen(true); };
  const handleDelete = async (id) => {
    if (window.confirm('Delete this habit? All history will be lost.')) await removeHabit(id);
  };
  const handleModalClose = () => { setModalOpen(false); setEditingHabit(null); };
  const handleSave = async (data) => {
    if (editingHabit) await editHabit(editingHabit._id, data);
    else await addHabit(data);
  };

  const todo = habits.filter((h) => !completedIds.includes(h._id));
  const done = habits.filter((h) => completedIds.includes(h._id));

  if (loading) {
    return (
      <div className={styles.center}>
        <div className={styles.spinner} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.date}>{todayLabel}</p>
          <h1 className={styles.greeting}>
            {completionRate === 100 && habits.length > 0 ? ' All doneee!!!' : `Hey, ${user?.name?.split(' ')[0]}`}
          </h1>
        </div>
        <button className={styles.addBtn} onClick={() => setModalOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New habit
        </button>
      </div>

      {habits.length > 0 && (
        <div className={styles.progressSection}>
          <div className={styles.progressLabel}>
            <span>{completedIds.length} of {habits.length} completed</span>
            <span className={styles.progressPct}>{completionRate}%</span>
          </div>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${completionRate}%` }} />
          </div>
        </div>
      )}

      {error && <div className={styles.errorMsg}>{error}</div>}

      {habits.length === 0 && (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🔗</div>
          <h3>No habits yet</h3>
          <p>Create your first habit and start building your chain.</p>
          <button className={styles.emptyBtn} onClick={() => setModalOpen(true)}>Create a habit</button>
        </div>
      )}

      {todo.length > 0 && (
        <div className={styles.section}>
          <div className={styles.habitList}>
            {todo.map((habit) => (
              <HabitCard key={habit._id} habit={habit} completed={false}
                onToggle={toggleCompletion} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      )}

      {done.length > 0 && (
        <div className={styles.section}>
          <p className={styles.sectionLabel}>Done today</p>
          <div className={styles.habitList}>
            {done.map((habit) => (
              <HabitCard key={habit._id} habit={habit} completed={true}
                onToggle={toggleCompletion} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      )}

      <HabitModal isOpen={modalOpen} onClose={handleModalClose} onSave={handleSave} editingHabit={editingHabit} />
    </div>
  );
}

export default Today;