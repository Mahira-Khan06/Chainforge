import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format, parseISO } from 'date-fns';
import styles from './CompletionChart.module.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipDate}>{label}</p>
      <p className={styles.tooltipValue}>{payload[0].value}% complete</p>
      <p className={styles.tooltipSub}>{payload[0].payload.completions} habit{payload[0].payload.completions !== 1 ? 's' : ''} done</p>
    </div>
  );
};

function CompletionChart({ chartData }) {
  const [range, setRange] = useState(30);

  const filtered = chartData?.slice(-range) || [];

  const formatted = filtered.map(d => ({
    ...d,
    label: format(parseISO(d.date), range === 7 ? 'EEE' : 'MMM d'),
  }));

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h3 className={styles.title}>Daily completion</h3>
        <div className={styles.toggles}>
          {[7, 30].map(r => (
            <button key={r} className={`${styles.toggle} ${range === r ? styles.toggleActive : ''}`} onClick={() => setRange(r)}>
              {r}d
            </button>
          ))}
        </div>
      </div>

      {formatted.length === 0 ? (
        <div className={styles.empty}>No completion data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={formatted} barSize={range === 7 ? 28 : 10} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
            <XAxis
              dataKey="label"
              tick={{ fill: '#555', fontSize: 11, fontFamily: 'DM Mono, monospace' }}
              axisLine={false} tickLine={false}
              interval={range === 30 ? 4 : 0}
            />
            <YAxis
              domain={[0, 100]} tick={{ fill: '#555', fontSize: 11 }}
              axisLine={false} tickLine={false} tickFormatter={v => `${v}%`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(249,115,22,0.06)' }} />
            <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
              {formatted.map((entry, i) => (
                <Cell key={i} fill={entry.rate >= 80 ? '#f97316' : entry.rate >= 50 ? '#fb923c' : '#2a2a2a'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}