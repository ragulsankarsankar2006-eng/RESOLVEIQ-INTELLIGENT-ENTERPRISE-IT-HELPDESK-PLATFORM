import React from 'react';

const STATUS_SEGMENTS = [
  { key: 'OPEN', label: 'Open', color: '#0284c7' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#d97706' },
  { key: 'RESOLVED', label: 'Resolved', color: '#16a34a' },
];

export default function StatusChart({ open = 0, inProgress = 0, resolved = 0 }) {
  const counts = {
    OPEN: Number(open) || 0,
    IN_PROGRESS: Number(inProgress) || 0,
    RESOLVED: Number(resolved) || 0,
  };
  const total = counts.OPEN + counts.IN_PROGRESS + counts.RESOLVED;

  const size = 160;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 28 }}>
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            STATUS_SEGMENTS.map((seg) => {
              const value = counts[seg.key];
              if (value <= 0) return null;
              const dash = (value / total) * circumference;
              const offset = circumference - cumulativeOffset;
              cumulativeOffset += dash;
              return (
                <circle
                  key={seg.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={offset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{ transition: 'stroke-dasharray 300ms ease' }}
                />
              );
            })}
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.1 }}>{total}</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
            Total Tickets
          </span>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {STATUS_SEGMENTS.map((seg) => {
          const val = counts[seg.key];
          const pct = total > 0 ? Math.round((val / total) * 100) : 0;
          return (
            <div key={seg.key}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.84rem',
                  marginBottom: 4,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: seg.color,
                      display: 'inline-block',
                    }}
                  />
                  {seg.label}
                </span>
                <span style={{ fontWeight: 600 }}>
                  {val} <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>({pct}%)</span>
                </span>
              </div>
              <div
                style={{
                  height: 7,
                  borderRadius: 999,
                  background: 'var(--color-bg-muted)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: seg.color,
                    borderRadius: 999,
                    transition: 'width 300ms ease',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
