import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getIcon } from './iconList';

// Renders a habit's icon. Falls back gracefully if the stored value
// is still an old emoji string (for habits created before this change).
function HabitIcon({ icon, size = 18, color }) {
  const isKnownIcon = typeof icon === 'string' && getIcon(icon);

  if (!isKnownIcon) {
    // Old emoji data — just render it as text so nothing breaks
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