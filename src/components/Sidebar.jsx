import React from 'react';
import {
  LayoutDashboard,
  Calendar,
  Layers,
  Users,
  Wand2,
  Sliders,
  Bot,
  FileSpreadsheet,
  TrendingUp,
  ShieldAlert,
  UserCheck,
  CheckCircle,
  Building2
} from 'lucide-react';

export default function Sidebar({ activeTab, onSelectTab, currentUser }) {
  const isSuperUser = currentUser?.role === 'ROLE_SUPER_USER';

  return (
    <aside className="sidebar" id="app-sidebar">
      <div className="sidebar-header">
        <div className="brand-badge">A</div>
        <div className="brand-info">
          <h2>AMSA Timetable</h2>
          <span>Academic Suite v1.0</span>
        </div>
      </div>

      <div className="sidebar-nav">
        {isSuperUser ? (
          <>
            <div className="nav-section-title">Overview</div>
            <button
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => onSelectTab('dashboard')}
              id="nav-dashboard-btn"
            >
              <LayoutDashboard size={18} />
              <span>Dashboard & Metrics</span>
            </button>

            <div className="nav-section-title">Academic Setup</div>
            <button
              className={`nav-item ${activeTab === 'master-data' ? 'active' : ''}`}
              onClick={() => onSelectTab('master-data')}
              id="nav-master-data-btn"
            >
              <Building2 size={18} />
              <span>Master Data Studio</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'faculty' ? 'active' : ''}`}
              onClick={() => onSelectTab('faculty')}
              id="nav-faculty-btn"
            >
              <Users size={18} />
              <span>Faculty Directory & Staff</span>
            </button>

            <div className="nav-section-title">Timetable Operations</div>
            <button
              className={`nav-item ${activeTab === 'generation' ? 'active' : ''}`}
              onClick={() => onSelectTab('generation')}
              id="nav-generation-btn"
            >
              <Wand2 size={18} />
              <span>Timetable Generation</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'timetable' ? 'active' : ''}`}
              onClick={() => onSelectTab('timetable')}
              id="nav-timetable-btn"
            >
              <Calendar size={18} />
              <span>Timetable Explorer</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'adjustments' ? 'active' : ''}`}
              onClick={() => onSelectTab('adjustments')}
              id="nav-adjustments-btn"
            >
              <Sliders size={18} />
              <span>Manual Adjustments</span>
            </button>

            <div className="nav-section-title">AI & Data Hub</div>
            <button
              className={`nav-item ${activeTab === 'chatbot' ? 'active' : ''}`}
              onClick={() => onSelectTab('chatbot')}
              id="nav-chatbot-btn"
            >
              <Bot size={18} />
              <span>Offline AI / NLP Arena</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'csv' ? 'active' : ''}`}
              onClick={() => onSelectTab('csv')}
              id="nav-csv-btn"
            >
              <FileSpreadsheet size={18} />
              <span>CSV Import & Export</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'market-research' ? 'active' : ''}`}
              onClick={() => onSelectTab('market-research')}
              id="nav-research-btn"
            >
              <TrendingUp size={18} />
              <span>Data Analyst / Pitch Hub</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'audit' ? 'active' : ''}`}
              onClick={() => onSelectTab('audit')}
              id="nav-audit-btn"
            >
              <ShieldAlert size={18} />
              <span>Security & Audit Trail</span>
            </button>
          </>
        ) : (
          <>
            <div className="nav-section-title">Teacher Portal</div>
            <button
              className={`nav-item ${activeTab === 'timetable' ? 'active' : ''}`}
              onClick={() => onSelectTab('timetable')}
              id="nav-my-timetable-btn"
            >
              <Calendar size={18} />
              <span>My Teaching Schedule</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'faculty-portal' ? 'active' : ''}`}
              onClick={() => onSelectTab('faculty-portal')}
              id="nav-my-preferences-btn"
            >
              <UserCheck size={18} />
              <span>Subject & Slot Preferences</span>
            </button>
          </>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">
            {currentUser?.fullName?.charAt(0) || 'U'}
          </div>
          <div className="user-details">
            <div className="name">{currentUser?.fullName}</div>
            <div className="role-tag">{currentUser?.designation || currentUser?.role}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
