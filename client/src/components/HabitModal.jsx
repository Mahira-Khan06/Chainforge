import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ICON_OPTIONS, getIcon } from './iconList';
import styles from './HabitModal.module.css';

function HabitModal({ isOpen, onClose, onSave, editingHabit }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('bolt');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setIcon(ICON_OPTIONS.includes(editingHabit.emoji) ? editingHabit.emoji : 'bolt');
    } else {
      setName('');
      setIcon('bolt');
    }
    setError('');
  }, [editingHabit, isOpen]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Please enter a habit name'); return; }
    try {
      setLoading(true); setError('');
      await onSave({ name: name.trim(), emoji: icon });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{editingHabit ? 'Edit habit' : 'New habit'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <FontAwesomeIcon icon={getIcon('bolt')} style={{ display: 'none' }} />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.field}>
            <label className={styles.label}>Habit name</label>
            <input
              ref={inputRef}
              className={styles.input}
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); if (error) setError(''); }}
              placeholder="e.g. Read 20 minutes"
              maxLength={100}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Icon</label>
            <div className={styles.iconGrid}>
              {ICON_OPTIONS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`${styles.iconBtn} ${icon === key ? styles.iconSelected : ''}`}
                  onClick={() => setIcon(key)}
                  title={key}
                >
                  <FontAwesomeIcon icon={getIcon(key)} />
                </button>
              ))}
            </div>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? 'Saving…' : editingHabit ? 'Save changes' : 'Create habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default HabitModal;