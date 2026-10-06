import React from 'react';
import { Sparkles, Shield, UserCheck, Moon, Sun, LogOut, CheckCircle2, User } from 'lucide-react';

export default function Navbar({ currentUser, onSwitchRole, onLogout, theme, onToggleTheme }) {
  const isSuperUser = currentUser?.role === 'ROLE_SUPER_USER';

  return (
    <header className="top-navbar" id="app-top-navbar">
      <div className="navbar-left">
        <div className="badge badge-success">
          <CheckCircle2 size={14} />
          <span>100% Conflict-Free Engine</span>
        </div>
        <div className="badge badge-info">
          <Sparkles size={14} />
          <span>Offline AI/ML Chatbot Active</span>
        </div>
      </div>

      <div className="navbar-right">
        {/* Quick Role Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-glass-strong)', padding: '6px 12px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>SWITCH VIEW:</span>
          <select
            value={currentUser?.username || 'admin'}
            onChange={(e) => onSwitchRole(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="admin" style={{ background: '#1e293b', color: '#fff' }}>HOD / Super User (Dr. Sanjeev Roy)</option>
            <option value="abhishek" style={{ background: '#1e293b', color: '#fff' }}>Teacher: Dr. Abhishek Sharma</option>
            <option value="priya" style={{ background: '#1e293b', color: '#fff' }}>Teacher: Prof. Priya Verma</option>
            <option value="rajesh" style={{ background: '#1e293b', color: '#fff' }}>Teacher: Dr. Rajesh Kumar</option>
            <option value="sunita" style={{ background: '#1e293b', color: '#fff' }}>Teacher: Prof. Sunita Patil</option>
            <option value="vikram" style={{ background: '#1e293b', color: '#fff' }}>Teacher: Dr. Vikram Malhotra</option>
          </select>
        </div>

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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '8px', borderLeft: '1px solid var(--border-color)' }}>
          <div className="user-avatar" style={{ width: '34px', height: '34px', fontSize: '0.85rem' }}>
            {currentUser?.fullName?.charAt(0) || 'U'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{currentUser?.fullName}</span>
            <span style={{ fontSize: '0.7rem', color: isSuperUser ? 'var(--accent-secondary)' : 'var(--purple)', fontWeight: 700 }}>
              {isSuperUser ? 'SUPER USER (HOD)' : 'TEACHER (USER)'}
            </span>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="btn btn-outline btn-sm"
          style={{ marginLeft: '8px', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
          title="Sign Out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
