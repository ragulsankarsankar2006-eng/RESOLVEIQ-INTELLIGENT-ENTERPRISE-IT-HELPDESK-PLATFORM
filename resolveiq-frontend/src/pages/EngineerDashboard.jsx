import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Clock,
  Wrench,
  CheckCircle2,
  ClipboardList,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { extractApiError, formatDateShort } from '../utils/formatters';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { SkeletonCards, SkeletonTable } from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';

export default function EngineerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await dashboardService.getEngineerDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load engineer dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const tickets = data?.recentTickets || data?.tickets || [];
  const pendingCount = data?.pendingTickets ?? data?.openTickets ?? 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Engineer Workbench</h1>
          <p className="page-subtitle">
            Review incoming IT incidents, update ticket states, and post resolutions.
          </p>
        </div>
        <Link to="/manage-tickets" className="btn btn-primary">
          <ClipboardList size={16} />
          Manage All Tickets
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <>
          <SkeletonCards count={4} />
          <SkeletonTable rows={5} cols={7} />
        </>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Tickets"
              value={data?.totalTickets ?? 0}
              icon={Ticket}
              tone="blue"
            />
            <StatCard
              label="Pending (Open)"
              value={pendingCount}
              icon={Clock}
              tone="sky"
            />
            <StatCard
              label="In Progress"
              value={data?.inProgressTickets ?? 0}
              icon={Wrench}
              tone="amber"
            />
            <StatCard
              label="Resolved"
              value={data?.resolvedTickets ?? 0}
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Ticket Queue</h2>
              <Link to="/manage-tickets" className="btn btn-secondary btn-sm">
                Open Ticket Manager
              </Link>
            </div>
            {tickets.length === 0 ? (
              <EmptyState
                icon={Ticket}
                title="Queue is clear"
                description="No tickets are currently in the system."
              />
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Requester</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((ticket) => (
                      <tr key={ticket.id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                          #{ticket.id}
                        </td>
                        <td style={{ fontWeight: 500 }}>{ticket.title}</td>
                        <td>{ticket.category}</td>
                        <td>{ticket.employeeName || ticket.employee?.name || '—'}</td>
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
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <Link to={`/tickets/${ticket.id}`} className="btn btn-secondary btn-sm">
                              <Eye size={14} /> View
                            </Link>
                            <Link
                              to={`/manage-tickets?ticketId=${ticket.id}`}
                              className="btn btn-primary btn-sm"
                            >
                              Update
                            </Link>
                          </div>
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
