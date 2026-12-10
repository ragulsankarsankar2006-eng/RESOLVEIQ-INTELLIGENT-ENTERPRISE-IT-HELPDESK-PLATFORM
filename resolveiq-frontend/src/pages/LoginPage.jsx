import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  CheckCircle2,
  Zap,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError, getRoleHomeRoute } from '../utils/formatters';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@resolveiq.com', password: 'Admin@123' },
  { role: 'Engineer', email: 'engineer@resolveiq.com', password: 'Engineer@123' },
  { role: 'Employee', email: 'employee@resolveiq.com', password: 'Employee@123' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Password is required.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Signed in as ${user.name} (${user.role})`);
      navigate(getRoleHomeRoute(user.role), { replace: true });
    } catch (err) {
      const msg = extractApiError(err, 'Invalid email or password.');
      setApiError(msg);
      toast.error(msg, 'Sign-in failed');
    } finally {
      setSubmitting(false);
    }
  }

  function handleQuickFill(account) {
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({});
    setApiError('');
  }

  return (
    <div className="login-page">
      <div className="login-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 11,
                background: 'rgba(255, 255, 255, 0.16)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
                ResolveIQ
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                Enterprise IT Helpdesk Platform
              </div>
            </div>
          </div>

          <div className="login-hero-content">
            <h1>Streamline IT incidents from intake to resolution.</h1>
            <p>
              Built for modern service teams — empower employees to report issues effortlessly,
              equip engineers to resolve faster, and give administrators live visibility.
            </p>

            <div className="login-feature-list">
              <div className="login-feature-item">
                <Zap size={18} />
                <span>Role-based workflows for Employees, Engineers &amp; Admins</span>
              </div>
              <div className="login-feature-item">
                <CheckCircle2 size={18} />
                <span>End-to-end SLA status tracking &amp; resolution audit trail</span>
              </div>
              <div className="login-feature-item">
                <BarChart3 size={18} />
                <span>Real-time operational analytics backed by Spring Boot &amp; JPA</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>
          ResolveIQ Service Desk • Three-Tier Enterprise Architecture
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div className="brand-mark">
              <ShieldCheck size={19} />
            </div>
            <div>
              <div className="brand-name">ResolveIQ</div>
              <div className="brand-tag">Sign in to your workspace</div>
            </div>
          </div>

          <h2 style={{ margin: '18px 0 4px', fontSize: '1.35rem', fontWeight: 700 }}>
            Welcome back
          </h2>
          <p style={{ margin: '0 0 22px', color: 'var(--color-text-secondary)', fontSize: '0.88rem' }}>
            Enter your corporate credentials to continue.
          </p>

          {apiError && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Work Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                  }}
                />
                <input
                  id="login-email"
                  type="email"
                  className={`form-control ${fieldErrors.email ? 'error' : ''}`}
                  style={{ paddingLeft: 38 }}
                  placeholder="name@resolveiq.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && <div className="form-error">{fieldErrors.email}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                  }}
                />
                <input
                  id="login-password"
                  type="password"
                  className={`form-control ${fieldErrors.password ? 'error' : ''}`}
                  style={{ paddingLeft: 38 }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
              {fieldErrors.password && <div className="form-error">{fieldErrors.password}</div>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', marginTop: 4 }}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" /> Signing in...
                </>
              ) : (
                <>
                  <LogIn size={17} /> Sign In
                </>
              )}
            </button>
          </form>

          <div className="demo-box">
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              Quick-fill Demo Credentials
            </div>
            <div className="demo-buttons">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  className="demo-btn"
                  onClick={() => handleQuickFill(acc)}
                >
                  <span className="demo-btn-role">{acc.role}</span>
                  <span className="demo-btn-email">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
