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