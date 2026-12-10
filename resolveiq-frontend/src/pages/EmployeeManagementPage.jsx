import React, { useEffect, useMemo, useState } from 'react';
import { UserPlus, Search, Edit3, Trash2, X, AlertCircle, Users } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/formatters';
import { SkeletonTable } from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import ConfirmModal from '../components/common/ConfirmModal';

const ROLE_BADGES = {
  ADMIN: 'badge-role-admin',
  ENGINEER: 'badge-role-engineer',
  EMPLOYEE: 'badge-role-employee',
};

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'EMPLOYEE',
  department: '',
};

export default function EmployeeManagementPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadEmployees() {
    setLoading(true);
    setError('');
    try {
      const data = await employeeService.getAll();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load employees.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  function openCreateModal() {
    setEditingEmployee(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  }

  function openEditModal(emp) {
    setEditingEmployee(emp);
    setForm({
      name: emp.name || '',
      email: emp.email || '',
      password: '',
      role: emp.role || 'EMPLOYEE',
      department: emp.department || '',
    });
    setFormErrors({});
    setModalOpen(true);
  }

  function validateForm() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Valid email is required.';
    }
    if (!editingEmployee && (!form.password || form.password.length < 6)) {
      errs.password = 'Password (min 6 characters) is required for new accounts.';
    }
    if (!form.department.trim()) errs.department = 'Department is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        department: form.department.trim(),
      };
      if (form.password.trim()) {
        payload.password = form.password;
      }

      if (editingEmployee) {
        const updated = await employeeService.update(editingEmployee.id, payload);
        setEmployees((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        toast.success(`Updated ${updated.name}.`);
      } else {
        const created = await employeeService.create(payload);
        setEmployees((prev) => [...prev, created]);
        toast.success(`Created employee ${created.name}.`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save employee.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await employeeService.remove(deleteTarget.id);
      setEmployees((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success(`Removed ${deleteTarget.name}.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete employee.'));
    } finally {
      setDeleting(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (emp) =>
        (emp.name || '').toLowerCase().includes(q) ||
        (emp.email || '').toLowerCase().includes(q) ||
        (emp.department || '').toLowerCase().includes(q) ||
        (emp.role || '').toLowerCase().includes(q)
    );
  }, [employees, search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Directory</h1>
          <p className="page-subtitle">Create, update, and manage ResolveIQ user accounts.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <UserPlus size={16} /> Add Employee
        </button>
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
                placeholder="Search by name, email, department, or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No employees found"
              description="Try a different search or add a new employee."
            />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Role</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((emp) => (
                    <tr key={emp.id}>
                      <td style={{ fontWeight: 600 }}>#{emp.id}</td>
                      <td style={{ fontWeight: 500 }}>{emp.name}</td>
                      <td style={{ color: 'var(--color-text-secondary)' }}>{emp.email}</td>
                      <td>{emp.department}</td>
                      <td>
                        <span className={`badge ${ROLE_BADGES[emp.role] || 'badge-low'}`}>
                          {emp.role}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditModal(emp)}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--color-danger)' }}
                            disabled={currentUser?.id === emp.id}
                            title={
                              currentUser?.id === emp.id
                                ? 'Cannot delete your own active session account'
                                : 'Delete employee'
                            }
                            onClick={() => setDeleteTarget(emp)}
                          >
                            <Trash2 size={14} /> Delete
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

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingEmployee ? `Edit ${editingEmployee.name}` : 'Add New Employee'}
              </h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="emp-name">
                    Full Name
                  </label>
                  <input
                    id="emp-name"
                    type="text"
                    className={`form-control ${formErrors.name ? 'error' : ''}`}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  {formErrors.name && <div className="form-error">{formErrors.name}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="emp-email">
                    Email Address
                  </label>
                  <input
                    id="emp-email"
                    type="email"
                    className={`form-control ${formErrors.email ? 'error' : ''}`}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  {formErrors.email && <div className="form-error">{formErrors.email}</div>}
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-role">
                      Role
                    </label>
                    <select
                      id="emp-role"
                      className="form-control"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                    >
                      <option value="EMPLOYEE">EMPLOYEE</option>
                      <option value="ENGINEER">ENGINEER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-dept">
                      Department
                    </label>
                    <input
                      id="emp-dept"
                      type="text"
                      className={`form-control ${formErrors.department ? 'error' : ''}`}
                      placeholder="e.g., Engineering, Finance, IT"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                    />
                    {formErrors.department && (
                      <div className="form-error">{formErrors.department}</div>
                    )}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="emp-password">
                    {editingEmployee ? 'New Password (optional)' : 'Password'}
                  </label>
                  <input
                    id="emp-password"
                    type="password"
                    className={`form-control ${formErrors.password ? 'error' : ''}`}
                    placeholder={
                      editingEmployee ? 'Leave blank to keep existing password' : 'Min 6 characters'
                    }
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  {formErrors.password && <div className="form-error">{formErrors.password}</div>}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <span className="spinner" /> Saving...
                    </>
                  ) : editingEmployee ? (
                    'Save Changes'
                  ) : (
                    'Create Employee'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Employee"
        message={`Are you sure you want to remove ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmTone="danger"
        isSubmitting={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
