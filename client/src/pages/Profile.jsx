import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import { updateProfile } from '../api/auth';
import { getStats } from '../api/completions';
import styles from './Profile.module.css';

function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const s = await getStats(365);
        setStats(s);
      } catch {
        // stats are optional — fail silently
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) { setSaveError('Name cannot be empty'); return; }
    try {
      setSaving(true); setSaveError(''); setSaveSuccess(false);
      const { user: updated } = await updateProfile({ name: name.trim() });
      updateUser(updated);
      setEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update name');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setEditing(false);
    setSaveError('');
  };

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '—';

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Profile</h1>
      </div>

      {/* Avatar + name */}
      <div className={styles.card}>
        <div className={styles.avatarRow}>
          <div className={styles.avatar}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{user?.name}</p>
            <p className={styles.userEmail}>{user?.email}</p>
            <p className={styles.userJoined}>Joined {joinedDate}</p>
          </div>
        </div>
      </div>

      {/* Edit display name */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>Display name</h2>
          {!editing && (
            <button className={styles.editBtn} onClick={() => setEditing(true)}>Edit</button>
          )}
        </div>

        {editing ? (
          <div className={styles.editForm}>
            {saveError && <div className={styles.error}>{saveError}</div>}
            <input
              className={styles.input}
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); if (saveError) setSaveError(''); }}
              placeholder="Your display name"
              maxLength={50}
              autoFocus
            />
            <div className={styles.editActions}>
              <button className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
              <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.nameDisplay}>
            <span>{user?.name}</span>
            {saveSuccess && <span className={styles.successBadge}>✓ Saved</span>}
          </div>
        )}
      </div>

      {/* Stats summary */}
      {stats && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Stats</h2>
          <div className={styles.statGrid}>
            <div className={styles.statItem}>
              <p className={styles.statValue}>{stats.habitCount}</p>
              <p className={styles.statLabel}>Active habits</p>
            </div>
            <div className={styles.statItem}>
              <p className={styles.statValue}>{stats.totalCompletions.toLocaleString()}</p>
              <p className={styles.statLabel}>Total completions</p>
            </div>
            <div className={styles.statItem}>
              <p className={styles.statValue} style={{ color: 'var(--accent)' }}>{stats.todayRate}%</p>
              <p className={styles.statLabel}>Today's rate</p>
            </div>
          </div>
        </div>
      )}

      {/* Account info */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Account</h2>
        <div className={styles.accountRow}>
          <span className={styles.accountLabel}>Email</span>
          <span className={styles.accountValue}>{user?.email}</span>
        </div>
        <div className={styles.accountRow}>
          <span className={styles.accountLabel}>Member since</span>
          <span className={styles.accountValue}>{joinedDate}</span>
        </div>
      </div>
    </div>
  );
}

export default Profile;