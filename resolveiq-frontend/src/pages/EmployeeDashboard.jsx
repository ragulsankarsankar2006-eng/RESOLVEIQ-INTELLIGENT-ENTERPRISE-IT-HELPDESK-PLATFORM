import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Clock,
  CheckCircle2,
  PlusCircle,
  Eye,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { extractApiError, formatDateShort } from '../utils/formatters';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { SkeletonCards, SkeletonTable } from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      if (!user?.id) return;
      setLoading(true);
      setError('');
      try {
        const data = await dashboardService.getEmployeeDashboard(user.id);
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load dashboard metrics.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const recentTickets = stats?.recentTickets || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name || 'Employee'}</h1>
          <p className="page-subtitle">
            Monitor your IT support tickets and create new requests anytime.
          </p>
        </div>
        <Link to="/tickets/new" className="btn btn-primary">
          <PlusCircle size={16} />
          Create Ticket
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
          <SkeletonTable rows={4} cols={6} />
        </>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="My Total Tickets"
              value={stats?.totalTickets ?? 0}
              icon={Ticket}
              tone="blue"
            />
            <StatCard
              label="Open Tickets"
              value={stats?.openTickets ?? 0}
              icon={Clock}
              tone="sky"
            />
            <StatCard
              label="In Progress"
              value={stats?.inProgressTickets ?? 0}
              icon={Loader2}
              tone="amber"
            />
            <StatCard
              label="Resolved Tickets"
              value={stats?.resolvedTickets ?? 0}
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Ticket Activity</h2>
              <Link to="/my-tickets" className="btn btn-ghost btn-sm">
                View All Tickets
              </Link>
            </div>
            {recentTickets.length === 0 ? (
              <EmptyState
                icon={Ticket}
                title="No tickets submitted yet"
                description="Need help with hardware, software, or network access? Submit a ticket to get started."
                action={
                  <Link to="/tickets/new" className="btn btn-primary">
                    <PlusCircle size={16} /> Create Ticket
                  </Link>
                }
              />
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th style={{ textAlign: 'right' }}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTickets.map((ticket) => (
                      <tr key={ticket.id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                          #{ticket.id}
                        </td>
                        <td style={{ fontWeight: 500 }}>{ticket.title}</td>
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
