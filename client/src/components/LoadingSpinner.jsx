import React from 'react';
import styles from './LoadingSpinner.module.css';
function LoadingSpinner({ text = 'Loading…' }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.spinner} />
      {text && <p className={styles.text}>{text}</p>}
    </div>
  );
}
export default LoadingSpinner;
JSEOF

cat > /home/claude/chainforge/client/src/components/LoadingSpinner.module.css << 'EOF'
.wrap { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:60vh; gap:16px; }
.spinner { width:36px; height:36px; border:3px solid var(--border); border-top-color:var(--accent); border-radius:50%; animation:spin 0.7s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
.text { font-size:14px; color:var(--text-muted); }
EOF
echo "LoadingSpinner done"