import React from 'react';

const STATUS_MAP = {
  OPEN: { label: 'Open', className: 'badge-open' },
  IN_PROGRESS: { label: 'In Progress', className: 'badge-in-progress' },
  RESOLVED: { label: 'Resolved', className: 'badge-resolved' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || {
    label: status || 'Unknown',
    className: 'badge-low',
  };

  return (
    <span className={`badge ${config.className}`}>
      <span className="badge-dot" />
      {config.label}
    </span>
  );
}
