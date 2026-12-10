import React from 'react';

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="stats-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="stat-card">
          <div style={{ flex: 1 }}>
            <div className="skeleton" style={{ width: '55%', height: 14, marginBottom: 12 }} />
            <div className="skeleton" style={{ width: '35%', height: 28 }} />
          </div>
          <div className="skeleton" style={{ width: 42, height: 42, borderRadius: 10 }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 6 }) {
  return (
    <div className="card">
      <div className="card-body">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: 14,
              padding: '12px 0',
              borderBottom: rIdx < rows - 1 ? '1px solid var(--color-border)' : 'none',
            }}
          >
            {Array.from({ length: cols }).map((__, cIdx) => (
              <div key={cIdx} className="skeleton" style={{ height: 16 }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
