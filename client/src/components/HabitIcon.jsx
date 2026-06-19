import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getIcon } from './iconList';

function HabitIcon({ icon, size = 18, color }) {
  const isKnownIcon = typeof icon === 'string' && getIcon(icon);

  if (!isKnownIcon) {
    return <span style={{ fontSize: size }}>{icon || '⚡'}</span>;
  }

  return (
    <FontAwesomeIcon
      icon={getIcon(icon)}
      style={{ fontSize: size, color: color || 'var(--accent)' }}
    />
  );
}

export default HabitIcon;