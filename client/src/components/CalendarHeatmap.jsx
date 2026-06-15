import React, { useMemo } from 'react';
import styles from './CalendarHeatmap.module.css';

// How many weeks to show (52 = one full year)
const WEEKS_TO_SHOW = 52;
const DAYS_IN_WEEK = 7;
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function CalendarHeatmap({ dates }) {
  const completedSet = useMemo(() => new Set(dates), [dates]);

  // Build the grid: array of weeks, each week is 7 days (Sun→Sat)
  const grid = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    // Roll back to the most recent Saturday so the grid ends cleanly
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));

    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - WEEKS_TO_SHOW * 7 + 1);

    const weeks = [];
    let current = new Date(startDate);

    for (let w = 0; w < WEEKS_TO_SHOW; w++) {
      const week = [];
      for (let d = 0; d < DAYS_IN_WEEK; d++) {
        const dateStr = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
        const isFuture = current > today;
        week.push({
          dateStr,
          day: current.getDate(),
          month: current.getMonth(),
          year: current.getFullYear(),
          completed: !isFuture && completedSet.has(dateStr),
          isFuture,
          isToday: dateStr === formatDate(today),
        });
        current.setDate(current.getDate() + 1);
      }
      weeks.push(week);
    }
    return weeks;
  }, [completedSet]);

  // Month labels — figure out which column each month starts in
  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    grid.forEach((week, wi) => {
      const firstDay = week[0];
      if (firstDay.month !== lastMonth) {
        labels.push({ month: firstDay.month, col: wi });
        lastMonth = firstDay.month;
      }
    });
    return labels;
  }, [grid]);

  const totalCompleted = dates.length;

  return (
    <div className={styles.wrap}>
      {/* Month labels */}
      <div className={styles.monthRow}>
        <div className={styles.dayLabelSpacer} />
        <div className={styles.monthLabels}>
          {monthLabels.map(({ month, col }) => (
            <span
              key={`${month}-${col}`}
              className={styles.monthLabel}
              style={{ gridColumnStart: col + 1 }}
            >
              {MONTH_NAMES[month]}
            </span>
          ))}
        </div>
      </div>

      {/* Main grid */}
      <div className={styles.gridWrap}>
        {/* Day-of-week labels */}
        <div className={styles.dayLabels}>
          {DAY_LABELS.map((label, i) => (
            <span key={i} className={styles.dayLabel}>{label}</span>
          ))}
        </div>

        {/* Cell grid */}
        <div className={styles.grid}>
          {grid.map((week, wi) => (
            <div key={wi} className={styles.week}>
              {week.map((day) => (
                <div
                  key={day.dateStr}
                  className={`
                    ${styles.cell}
                    ${day.completed ? styles.cellCompleted : ''}
                    ${day.isFuture ? styles.cellFuture : ''}
                    ${day.isToday ? styles.cellToday : ''}
                  `}
                  title={`${day.dateStr}${day.completed ? ' ✓' : ''}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend + count */}
      <div className={styles.footer}>
        <span className={styles.count}>{totalCompleted} total completion{totalCompleted !== 1 ? 's' : ''}</span>
        <div className={styles.legend}>
          <span className={styles.legendLabel}>Less</span>
          <div className={`${styles.cell} ${styles.legendCell}`} />
          <div className={`${styles.cell} ${styles.legendCell} ${styles.cellLow}`} />
          <div className={`${styles.cell} ${styles.legendCell} ${styles.cellMid}`} />
          <div className={`${styles.cell} ${styles.legendCell} ${styles.cellCompleted}`} />
          <span className={styles.legendLabel}>More</span>
        </div>
      </div>
    </div>
  );
}

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default CalendarHeatmap;