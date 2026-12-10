import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ticketService } from '../services/ticketService';
import { extractApiError, getRoleHomeRoute } from '../utils/formatters';

const CATEGORIES = ['Hardware', 'Software', 'Network', 'Email', 'Other'];
const PRIORITIES = [
  { value: 'LOW', label: 'Low — Minor inconvenience' },
  { value: 'MEDIUM', label: 'Medium — Normal business impact' },
  { value: 'HIGH', label: 'High — Urgent issue affecting work' },
  { value: 'CRITICAL', label: 'Critical — System outage or blocker' },
];

export default function CreateTicketPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Hardware',
    priority: 'MEDIUM',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Ticket title is required.';
    } else if (form.title.trim().length < 4) {
      nextErrors.title = 'Title must be at least 4 characters.';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Please describe the issue.';
    } else if (form.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (!form.category) {
      nextErrors.category = 'Category is required.';
    }
    if (!form.priority) {
      nextErrors.priority = 'Priority is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await ticketService.create({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
        employeeId: user?.id,
      });
      toast.success(`Ticket #${created.id} submitted successfully.`);
      navigate(`/tickets/${created.id}`);
    } catch (err) {
      const msg = extractApiError(err, 'Failed to create ticket.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Create Support Ticket</h1>
          <p className="page-subtitle">
            Submit an IT request and our engineering team will triage it promptly.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate(getRoleHomeRoute(user?.role))}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      <div className="card" style={{ maxWidth: 760 }}>
        <div className="card-header">
          <h2 className="card-title">Ticket Details</h2>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="card-body">
            {apiError && (
              <div className="alert alert-error">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{apiError}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="ticket-title">
                Title <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="ticket-title"
                type="text"
                className={`form-control ${errors.title ? 'error' : ''}`}
                placeholder="e.g., Laptop battery drains rapidly / VPN connection fails"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              {errors.title && <div className="form-error">{errors.title}</div>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="ticket-category">
                  Category <span style={{ color: 'var(--color-danger)' }}>*</span>
                </label>
                <select
                  id="ticket-category"
                  className={`form-control ${errors.category ? 'error' : ''}`}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && <div className="form-error">{errors.category}</div>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ticket-priority">
                  Priority <span style={{ color: 'var(--color-danger)' }}>*</span>
                </label>
                <select
                  id="ticket-priority"
                  className={`form-control ${errors.priority ? 'error' : ''}`}
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                {errors.priority && <div className="form-error">{errors.priority}</div>}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="ticket-description">
                Description <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <textarea
                id="ticket-description"
                className={`form-control ${errors.description ? 'error' : ''}`}
                placeholder="Include steps to reproduce, error messages, device model, or urgency details..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              {errors.description && <div className="form-error">{errors.description}</div>}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" /> Submitting...
                </>
              ) : (
                <>
                  <Send size={16} /> Submit Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
