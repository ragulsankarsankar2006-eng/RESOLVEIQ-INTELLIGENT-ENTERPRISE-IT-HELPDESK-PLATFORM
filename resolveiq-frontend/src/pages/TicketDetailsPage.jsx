import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  User,
  Wrench,
  Tag,
  MessageSquare,
  AlertCircle,
} from 'lucide-react';
import { ticketService } from '../services/ticketService';
import { extractApiError, formatDateTime } from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { SkeletonTable } from '../components/common/SkeletonLoader';

export default function TicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadTicket() {
      setLoading(true);
      setError('');
      try {
        const data = await ticketService.getById(id);
        if (active) setTicket(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load ticket details.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTicket();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ width: 220, height: 28 }} />
        </div>
        <SkeletonTable rows={4} cols={2} />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div>
        <div className="page-header">
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Back
          </button>
        </div>
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Ticket not found.'}</span>
        </div>
      </div>
    );
  }

  const requesterName = ticket.employeeName || ticket.employee?.name || '—';
  const requesterEmail = ticket.employeeEmail || ticket.employee?.email || '';
  const requesterDept = ticket.employeeDepartment || ticket.employee?.department || '';
  const engineerName =
    ticket.assignedEngineerName || ticket.assignedEngineer?.name || 'Unassigned';
  const engineerEmail = ticket.assignedEngineerEmail || ticket.assignedEngineer?.email || '';

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <span
              style={{
                fontWeight: 700,
                color: 'var(--color-primary-dark)',
                background: 'var(--color-primary-light)',
                padding: '2px 10px',
                borderRadius: 999,
                fontSize: '0.82rem',
              }}
            >
              Ticket #{ticket.id}
            </span>
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <h1 className="page-title">{ticket.title}</h1>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <div className="grid-3-1">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Issue Description</h2>
            </div>
            <div className="card-body">
              <p
                style={{
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  color: 'var(--color-text-primary)',
                  lineHeight: 1.65,
                }}
              >
                {ticket.description}
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquare size={18} color="var(--color-primary)" />
                Resolution Comments
              </h2>
            </div>
            <div className="card-body">
              {ticket.resolutionComment ? (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-bg-page)',
                    border: '1px solid var(--color-border)',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.6,
                  }}
                >
                  {ticket.resolutionComment}
                </div>
              ) : (
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                  No resolution comments added yet. An engineer will post an update as work
                  progresses.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="card" style={{ height: 'fit-content' }}>
          <div className="card-header">
            <h2 className="card-title">Ticket Metadata</h2>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Tag size={17} color="var(--color-text-muted)" style={{ marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>Category</div>
                <div style={{ fontWeight: 600 }}>{ticket.category}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <User size={17} color="var(--color-text-muted)" style={{ marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  Reported By
                </div>
                <div style={{ fontWeight: 600 }}>{requesterName}</div>
                {requesterEmail && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    {requesterEmail}
                  </div>
                )}
                {requesterDept && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                    Department: {requesterDept}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Wrench size={17} color="var(--color-text-muted)" style={{ marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  Assigned Engineer
                </div>
                <div style={{ fontWeight: 600 }}>{engineerName}</div>
                {engineerEmail && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    {engineerEmail}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Calendar size={17} color="var(--color-text-muted)" style={{ marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  Created Date
                </div>
                <div style={{ fontWeight: 500 }}>{formatDateTime(ticket.createdAt)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
