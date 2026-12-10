import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Eye, Edit3, X, AlertCircle, ClipboardList, Check } from 'lucide-react';
import { ticketService } from '../services/ticketService';
import { employeeService } from '../services/employeeService';
import { useToast } from '../context/ToastContext';
import { extractApiError, formatDateShort } from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { SkeletonTable } from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';

export default function ManageTicketsPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tickets, setTickets] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const [editingTicket, setEditingTicket] = useState(null);
  const [editForm, setEditForm] = useState({
    status: 'OPEN',
    priority: 'MEDIUM',
    assignedEngineerId: '',
    resolutionComment: '',
  });
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [ticketList, employeeList] = await Promise.all([
        ticketService.getAll(),
        employeeService.getAll().catch(() => []),
      ]);
      const safeTickets = Array.isArray(ticketList) ? ticketList : [];
      const safeEmployees = Array.isArray(employeeList) ? employeeList : [];
      setTickets(safeTickets);
      setEngineers(
        safeEmployees.filter((emp) => emp.role === 'ENGINEER' || emp.role === 'ADMIN')
      );

      const paramTicketId = searchParams.get('ticketId');
      if (paramTicketId) {
        const match = safeTickets.find((t) => String(t.id) === String(paramTicketId));
        if (match) {
          openEditModal(match);
        }
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to load tickets.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  function openEditModal(ticket) {
    setEditingTicket(ticket);
    setEditForm({
      status: ticket.status || 'OPEN',
      priority: ticket.priority || 'MEDIUM',
      assignedEngineerId:
        ticket.assignedEngineerId ?? ticket.assignedEngineer?.id ?? '',
      resolutionComment: ticket.resolutionComment || '',
    });
  }

  function closeEditModal() {
    setEditingTicket(null);
    if (searchParams.get('ticketId')) {
      const next = new URLSearchParams(searchParams);
      next.delete('ticketId');
      setSearchParams(next, { replace: true });
    }
  }

  async function handleSaveUpdate(e) {
    e.preventDefault();
    if (!editingTicket) return;
    setSaving(true);
    try {
      const engineerIdVal =
        editForm.assignedEngineerId === '' ? null : Number(editForm.assignedEngineerId);

      const updated = await ticketService.update(editingTicket.id, {
        title: editingTicket.title,
        description: editingTicket.description,
        category: editingTicket.category,
        priority: editForm.priority,
        status: editForm.status,
        assignedEngineerId: engineerIdVal,
        resolutionComment: editForm.resolutionComment.trim() || null,
      });

      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success(`Ticket #${updated.id} updated.`);
      closeEditModal();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update ticket.'));
    } finally {
      setSaving(false);
    }
  }

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
      if (!q) return true;
      const empName = (t.employeeName || t.employee?.name || '').toLowerCase();
      const engName = (t.assignedEngineerName || t.assignedEngineer?.name || '').toLowerCase();
      return (
        String(t.id).includes(q) ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q) ||
        empName.includes(q) ||
        engName.includes(q)
      );
    });
  }, [tickets, search, statusFilter, priorityFilter, categoryFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Tickets</h1>
          <p className="page-subtitle">
            Triage, assign engineers, transition workflow status, and log resolutions.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <SkeletonTable rows={6} cols={8} />
      ) : (
        <div className="card">
          <div className="toolbar">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="search"
                className="form-control"
                placeholder="Search ID, title, requester, or engineer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 140 }}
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
              style={{ width: 'auto', minWidth: 140 }}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 140 }}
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
              icon={ClipboardList}
              title="No tickets match your filters"
              description="Try clearing the search query or selecting different status/priority filters."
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
                    <th>Assigned Engineer</th>
                    <th>Created</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                        #{ticket.id}
                      </td>
                      <td style={{ fontWeight: 500, maxWidth: 260 }}>{ticket.title}</td>
                      <td>{ticket.employeeName || ticket.employee?.name || '—'}</td>
                      <td>{ticket.category}</td>
                      <td>
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td>
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td>
                        {ticket.assignedEngineerName ||
                          ticket.assignedEngineer?.name || (
                            <span style={{ color: 'var(--color-text-muted)' }}>Unassigned</span>
                          )}
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)' }}>
                        {formatDateShort(ticket.createdAt)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <Link to={`/tickets/${ticket.id}`} className="btn btn-secondary btn-sm">
                            <Eye size={14} /> View
                          </Link>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => openEditModal(ticket)}
                          >
                            <Edit3 size={14} /> Update
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {editingTicket && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Update Ticket #{editingTicket.id}</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                  {editingTicket.title}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={closeEditModal}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveUpdate}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="manage-status">
                      Status
                    </label>
                    <select
                      id="manage-status"
                      className="form-control"
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="manage-priority">
                      Priority
                    </label>
                    <select
                      id="manage-priority"
                      className="form-control"
                      value={editForm.priority}
                      onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="CRITICAL">CRITICAL</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="manage-engineer">
                    Assigned Engineer
                  </label>
                  <select
                    id="manage-engineer"
                    className="form-control"
                    value={editForm.assignedEngineerId}
                    onChange={(e) =>
                      setEditForm({ ...editForm, assignedEngineerId: e.target.value })
                    }
                  >
                    <option value="">Unassigned</option>
                    {engineers.map((eng) => (
                      <option key={eng.id} value={eng.id}>
                        {eng.name} ({eng.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="manage-comment">
                    Resolution Comment
                  </label>
                  <textarea
                    id="manage-comment"
                    className="form-control"
                    placeholder="Document troubleshooting steps, root cause, or final resolution..."
                    value={editForm.resolutionComment}
                    onChange={(e) =>
                      setEditForm({ ...editForm, resolutionComment: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <span className="spinner" /> Saving...
                    </>
                  ) : (
                    <>
                      <Check size={16} /> Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
