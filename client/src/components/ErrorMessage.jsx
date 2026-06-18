import React from 'react';
import styles from './ErrorMessage.module.css';

function ErrorMessage({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>⚠️</div>
      <p className={styles.message}>{message}</p>
      {onRetry && (
        <button className={styles.retryBtn} onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}

export default ErrorMessage;