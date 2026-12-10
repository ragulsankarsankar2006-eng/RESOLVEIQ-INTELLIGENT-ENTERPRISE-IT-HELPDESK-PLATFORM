import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle, Search, Eye, AlertCircle, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ticketService } from '../services/ticketService';
import { extractApiError, formatDateShort } from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { SkeletonTable } from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';

export default function MyTicketsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function loadTickets() {
      if (!user?.id) return;
      setLoading(true);
      setError('');
      try {
        const data = await ticketService.getByEmployee(user.id);
        if (active) {
          setTickets(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Unable to load your tickets.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTickets();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        String(t.id).includes(q) ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, search, statusFilter, categoryFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tickets</h1>
          <p className="page-subtitle">Track progress and resolution comments on your requests.</p>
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
        <SkeletonTable rows={5} cols={6} />
      ) : (
        <div className="card">
          <div className="toolbar">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="search"
                className="form-control"
                placeholder="Search by ticket ID, title, or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 150 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 150 }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="ALL">All Categories</option>
              <option value="Hardware">Hardware</option>
              <option value="Software">Software</option>
              <option value="Network">Network</option>
              <option value="Email">Email</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {filteredTickets.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="No matching tickets"
              description={
                tickets.length === 0
                  ? 'You have not submitted any support tickets yet.'
                  : 'Try adjusting your search or filter criteria.'
              }
              action={
                tickets.length === 0 && (
                  <Link to="/tickets/new" className="btn btn-primary">
                    <PlusCircle size={16} /> Create your first ticket
                  </Link>
                )
              }
            />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                        #{ticket.id}
                      </td>
                      <td style={{ fontWeight: 500, maxWidth: 320 }}>{ticket.title}</td>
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
                          <Eye size={14} /> View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
