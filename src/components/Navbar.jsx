import React, { useState, useEffect } from 'react';
import { Sparkles, KeyRound, Moon, Sun, LogOut, CheckCircle2, Bell, School, Menu, X } from 'lucide-react';
import { api } from '../services/api';
import NotificationCenterModal from './NotificationCenterModal';
import ChangePasswordModal from './ChangePasswordModal';

export default function Navbar({
  currentUser,
  onLogout,
  theme,
  onToggleTheme,
  onNavigate,
  mobileMenuOpen = false,
  onToggleMobileMenu
}) {
  const isSuperUser = currentUser?.role === 'ROLE_SUPER_USER' || currentUser?.role === 'ROLE_ADMIN' || currentUser?.role === 'ROLE_HOD';
  const [showNotifications, setShowNotifications] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    async function checkNotifications() {
      try {
        const notifs = await api.getMyNotifications();
        const list = Array.isArray(notifs) ? notifs : [];
        const unread = list.filter(n => !n.isRead && !n.read).length;
        setUnreadCount(unread);
      } catch (err) {
        // silent fail
      }
    }
    if (currentUser) {
      checkNotifications();
      const interval = setInterval(checkNotifications, 15000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  return (
    <header className="top-navbar" id="app-top-navbar">
      <div className="navbar-left">
        {onToggleMobileMenu && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            id="btn-mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}
        <div className="badge badge-success navbar-status-badge">
          <CheckCircle2 size={14} />
          <span>100% Conflict-Free Engine</span>
        </div>
        <div className="badge badge-info navbar-hide-tablet">
          <Sparkles size={14} />
          <span>TARA Assistant (100% Offline)</span>
        </div>
      </div>

      <div className="navbar-right">
        {/* Public Timetable Link */}
        <button
          onClick={() => onNavigate && onNavigate('public-timetable')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(52, 211, 153, 0.15)',
            border: '1px solid rgba(52, 211, 153, 0.3)',
            color: '#6ee7b7',
            padding: '6px 12px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
          title="Open Public Student Timetable"
        >
          <School size={14} />
          <span className="navbar-hide-mobile">Public Viewer</span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => setShowNotifications(true)}
          className="btn-icon btn-secondary"
          style={{ position: 'relative' }}
          title="Notifications"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-2px',
              right: '-2px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: '#ef4444',
              color: '#ffffff',
              fontSize: '0.65rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #1e293b'
            }}>
              {unreadCount}
            </span>
          )}
        </button>

        {/* Account Role Badge + Change Password */}
        <button
          onClick={() => setShowChangePassword(true)}
          className="btn-icon btn-secondary"
          title="Change Password"
          aria-label="Change Password"
        >
          <KeyRound size={17} />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="btn-icon btn-secondary"
          title="Toggle Theme"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* User Role Tag */}
        <div className="navbar-user-chip navbar-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '8px', borderLeft: '1px solid var(--border-color)' }}>
          <div className="user-avatar" style={{ width: '34px', height: '34px', fontSize: '0.85rem' }}>
            {currentUser?.fullName?.charAt(0) || 'U'}
          </div>
          <div className="navbar-user-meta" style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{currentUser?.fullName}</span>
            <span style={{ fontSize: '0.7rem', color: isSuperUser ? 'var(--accent-secondary)' : 'var(--purple)', fontWeight: 700 }}>
              {isSuperUser ? 'HOD / ADMIN' : 'FACULTY'}
            </span>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="btn btn-outline btn-sm"
          style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut size={16} />
        </button>
      </div>

      {/* Notifications Drawer Modal */}
      <NotificationCenterModal
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        onPasswordChanged={onLogout}
      />
    </header>
  );
}
