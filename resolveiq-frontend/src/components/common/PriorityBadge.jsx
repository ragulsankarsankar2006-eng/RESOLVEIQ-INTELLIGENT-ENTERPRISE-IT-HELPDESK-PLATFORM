import React from 'react';

const PRIORITY_MAP = {
  LOW: { label: 'Low', className: 'badge-low' },
  MEDIUM: { label: 'Medium', className: 'badge-medium' },
  HIGH: { label: 'High', className: 'badge-high' },
  CRITICAL: { label: 'Critical', className: 'badge-critical' },
};

export default function PriorityBadge({ priority }) {
  const config = PRIORITY_MAP[priority] || {
    label: priority || 'Unknown',
    className: 'badge-low',
  };

  return <span className={`badge ${config.className}`}>{config.label}</span>;
}
