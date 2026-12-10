import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Ticket,
  Clock,
  Wrench,
  CheckCircle2,
  Eye,
  AlertCircle,
  ClipboardList,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { extractApiError, formatDateShort } from '../utils/formatters';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import StatusChart from '../components/common/StatusChart';
import { SkeletonCards, SkeletonTable } from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';

const PRIORITY_ROWS = [
  { key: 'CRITICAL', label: 'Critical', color: '#dc2626' },
  { key: 'HIGH', label: 'High', color: '#ea580c' },
  { key: 'MEDIUM', label: 'Medium', color: '#2563eb' },
  { key: 'LOW', label: 'Low', color: '#64748b' },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAdmin() {
      setLoading(true);
      setError('');
      try {
        const res = await dashboardService.getAdminDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load admin dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAdmin();
    return () => {
      active = false;
    };
  }, []);

  const totalTickets = data?.totalTickets ?? 0;
  const openTickets = data?.openTickets ?? data?.statusBreakdown?.OPEN ?? 0;
  const inProgressTickets = data?.inProgressTickets ?? data?.statusBreakdown?.IN_PROGRESS ?? 0;
  const resolvedTickets = data?.resolvedTickets ?? data?.statusBreakdown?.RESOLVED ?? 0;
  const priorityMap = data?.priorityBreakdown || {};
  const recentTickets = data?.recentTickets || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Overview</h1>
          <p className="page-subtitle">
            Real-time service desk metrics, ticket distribution, and organization overview.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/employees" className="btn btn-secondary">
            <Users size={16} /> Manage Employees
          </Link>
          <Link to="/manage-tickets" className="btn btn-primary">
            <ClipboardList size={16} /> Manage Tickets
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <>
          <SkeletonCards count={5} />
          <SkeletonTable rows={5} cols={6} />
        </>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Employees"
              value={data?.totalEmployees ?? 0}
              icon={Users}
              tone="indigo"
            />
            <StatCard
              label="Total Tickets"
              value={totalTickets}
              icon={Ticket}
              tone="blue"
            />
            <StatCard label="Open Tickets" value={openTickets} icon={Clock} tone="sky" />
            <StatCard
              label="In Progress"
              value={inProgressTickets}
              icon={Wrench}
              tone="amber"
            />
            <StatCard
              label="Resolved Tickets"
              value={resolvedTickets}
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Ticket Status Breakdown</h2>
              </div>
              <div className="card-body">
                <StatusChart
                  open={openTickets}
                  inProgress={inProgressTickets}
                  resolved={resolvedTickets}
                />
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Priority Overview</h2>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {PRIORITY_ROWS.map((row) => {
                  const count = Number(priorityMap[row.key] ?? 0);
                  const pct = totalTickets > 0 ? Math.round((count / totalTickets) * 100) : 0;
                  return (
                    <div key={row.key}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 5,
                          fontSize: '0.86rem',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{row.label}</span>
                        <span style={{ color: 'var(--color-text-secondary)' }}>
                          {count} tickets ({pct}%)
                        </span>
                      </div>
                      <div
                        style={{
                          height: 8,
                          borderRadius: 999,
                          background: 'var(--color-bg-muted)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: row.color,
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
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Tickets</h2>
              <Link to="/manage-tickets" className="btn btn-ghost btn-sm">
                View All
              </Link>
            </div>
            {recentTickets.length === 0 ? (
              <EmptyState
                icon={Ticket}
                title="No tickets found"
                description="Tickets created by employees will appear here."
              />
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>Requester</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTickets.map((ticket) => (
                      <tr key={ticket.id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                          #{ticket.id}
                        </td>
                        <td style={{ fontWeight: 500 }}>{ticket.title}</td>
                        <td>{ticket.employeeName || ticket.employee?.name || '—'}</td>
                        <td>{ticket.category}</td>
                        <td>
                          <PriorityBadge priority={ticket.priority} />
                        </td>
                        <td>
                          <StatusBadge status={ticket.status} />
                        </td>
                        <td style={{ color: 'var(--color-text-secondary)' }}>
                          {formatDateShort(ticket.createdAt)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link to={`/tickets/${ticket.id}`} className="btn btn-secondary btn-sm">
                            <Eye size={14} /> View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
