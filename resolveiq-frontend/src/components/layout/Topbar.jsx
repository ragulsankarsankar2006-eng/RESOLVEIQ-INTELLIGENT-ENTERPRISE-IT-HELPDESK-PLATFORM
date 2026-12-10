import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials, formatDateShort } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';
import { ticketService } from '../../services/ticketService';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadAlerts() {
      if (!user) return;
      setLoadingAlerts(true);
      try {
        const list =
          user.role === 'EMPLOYEE' && user.id
            ? await ticketService.getByEmployee(user.id)
            : await ticketService.getAll();
        if (active && Array.isArray(list)) {
          setRecentTickets(list.slice(0, 5));
        }
      } catch {
        // Silently ignore alert fetch errors so shell remains usable
      } finally {
        if (active) setLoadingAlerts(false);
      }
    }
    loadAlerts();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    const target = user?.role === 'EMPLOYEE' ? '/my-tickets' : '/manage-tickets';
    navigate(q ? `${target}?q=${encodeURIComponent(q)}` : target);
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const activeAlertsCount = recentTickets.filter((t) => t.status !== 'RESOLVED').length;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <form className="topbar-search" onSubmit={handleSearchSubmit}>
          <Search size={16} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets by title, ID, or category..."
            aria-label="Search tickets"
          />
        </form>
      </div>

      <div className="topbar-right">
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Recent ticket alerts"
          >
            <Bell size={18} />
            {activeAlertsCount > 0 && <span className="notif-badge">{activeAlertsCount}</span>}
          </button>

          {notifOpen && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <span>Recent Ticket Alerts</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  {recentTickets.length} recent
                </span>
              </div>
              {loadingAlerts ? (
                <div style={{ padding: 16, fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                  Loading alerts...
                </div>
              ) : recentTickets.length === 0 ? (
                <div style={{ padding: 16, fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                  No recent ticket notifications.
                </div>
              ) : (
                <div>
                  {recentTickets.map((ticket) => (
                    <button
                      key={ticket.id}
                      type="button"
                      className="notif-item"
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        borderLeft: 'none',
                        borderRight: 'none',
                        borderTop: 'none',
                      }}
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(`/tickets/${ticket.id}`);
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          marginBottom: 4,
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: '0.82rem' }}>#{ticket.id}</span>
                        <StatusBadge status={ticket.status} />
                      </div>
                      <div
                        style={{
                          fontSize: '0.84rem',
                          fontWeight: 500,
                          color: 'var(--color-text-primary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {ticket.title}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                        {ticket.category} • {formatDateShort(ticket.createdAt)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="user-pill">
          <div className="avatar-circle" style={{ width: 30, height: 30, fontSize: '0.75rem' }}>
            {getInitials(user?.name)}
          </div>
          <div className="user-pill-info">
            <span className="user-pill-name">{user?.name}</span>
            <span className="user-pill-role">{user?.role}</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleLogout}
          title="Sign out"
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
