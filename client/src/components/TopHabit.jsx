import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './TopHabits.module.css';

function TopHabits({ habits }) {
  const navigate = useNavigate();
  const sorted = [...habits].sort((a, b) => b.currentStreak - a.currentStreak).slice(0, 5);

  if (sorted.length === 0) return null;

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Top streaks</h3>
      <div className={styles.list}>
        {sorted.map((habit, i) => (
          <div key={habit._id} className={styles.row} onClick={() => navigate(`/habit/${habit._id}`)}>
            <span className={styles.rank}>{i + 1}</span>
            <span className={styles.emoji}>{habit.emoji}</span>
            <span className={styles.name}>{habit.name}</span>
            <div className={styles.streakBadge}>
              <span>🔥</span>
              <span className={styles.streakNum}>{habit.currentStreak}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default TopHabits;
JSEOF

cat > /home/claude/chainforge/client/src/components/TopHabits.module.css << 'EOF'
.card { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:1.25rem; }
.title { font-size:14px; font-weight:600; margin-bottom:1rem; }
.list { display:flex; flex-direction:column; gap:4px; }
.row {
  display:flex; align-items:center; gap:10px; padding:10px 12px;
  border-radius:8px; cursor:pointer; transition:background 0.15s;
}
.row:hover { background:var(--bg-hover); }
.rank { font-size:12px; font-family:var(--mono); color:var(--text-dim); width:16px; text-align:center; flex-shrink:0; }
.emoji { font-size:16px; flex-shrink:0; }
.name { flex:1; font-size:14px; font-weight:500; color:var(--text); min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.streakBadge { display:flex; align-items:center; gap:4px; background:var(--accent-dim); border-radius:6px; padding:3px 8px; flex-shrink:0; }
.streakNum { font-size:13px; font-weight:600; font-family:var(--mono); color:var(--accent); }