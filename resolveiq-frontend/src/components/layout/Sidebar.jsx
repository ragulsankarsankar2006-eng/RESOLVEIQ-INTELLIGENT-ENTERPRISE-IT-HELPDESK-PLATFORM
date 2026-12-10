import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Ticket,
  ClipboardList,
  Users,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';

function getNavItems(role) {
  if (role === 'ADMIN') {
    return [
      { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard, end: true },
      { to: '/manage-tickets', label: 'Manage Tickets', icon: ClipboardList },
      { to: '/admin/employees', label: 'Employees', icon: Users },
      { to: '/tickets/new', label: 'Create Ticket', icon: PlusCircle },
    ];
  }
  if (role === 'ENGINEER') {
    return [
      { to: '/engineer', label: 'Engineer Dashboard', icon: LayoutDashboard, end: true },
      { to: '/manage-tickets', label: 'Manage Tickets', icon: ClipboardList },
    ];
  }
  return [
    { to: '/employee', label: 'My Dashboard', icon: LayoutDashboard, end: true },
    { to: '/tickets/new', label: 'Create Ticket', icon: PlusCircle },
    { to: '/my-tickets', label: 'My Tickets', icon: Ticket },
  ];
}

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const navItems = getNavItems(user?.role);

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <div className="brand-mark">
              <ShieldCheck size={19} />
            </div>
            <div className="brand-text">
              <span className="brand-name">ResolveIQ</span>
              <span className="brand-tag">IT Service Desk</span>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {user && (
          <div className="sidebar-footer">
            <div className="sidebar-role-card">
              <div className="avatar-circle">{getInitials(user.name)}</div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: '0.84rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user.name}
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>
                  {user.role} {user.department ? `• ${user.department}` : ''}
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
