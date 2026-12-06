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
  Building2,
  Building,
  Briefcase,
  PieChart,
  QrCode,
  Database,
  School
} from 'lucide-react';

export default function Sidebar({ activeTab, onSelectTab, currentUser, isOpen = false, onClose }) {
  const isSuperUser = currentUser?.role === 'ROLE_SUPER_USER' || currentUser?.role === 'ROLE_ADMIN' || currentUser?.role === 'ROLE_HOD';

  return (
    <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`} id="app-sidebar" aria-label="Main navigation">
      <div className="sidebar-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div className="brand-badge">A</div>
          <div className="brand-info">
            <h2>AMSA Academic</h2>
            <span>Enterprise Suite v2.0</span>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
            title="Close menu"
          >
            ✕
          </button>
        )}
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
              className={`nav-item ${activeTab === 'academic-setup' ? 'active' : ''}`}
              onClick={() => onSelectTab('academic-setup')}
              id="nav-academic-setup-btn"
            >
              <Layers size={18} />
              <span>Academic Years & Depts</span>
            </button>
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
              <span>Faculty Directory</span>
            </button>

            <div className="nav-section-title">Timetable Engine</div>
            <button
              className={`nav-item ${activeTab === 'generation' ? 'active' : ''}`}
              onClick={() => onSelectTab('generation')}
              id="nav-generation-btn"
            >
              <Wand2 size={18} />
              <span>Timetable Solver</span>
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

            <div className="nav-section-title">Reports & Analytics</div>
            <button
              className={`nav-item ${activeTab === 'workload-report' ? 'active' : ''}`}
              onClick={() => onSelectTab('workload-report')}
              id="nav-workload-report-btn"
            >
              <Briefcase size={18} />
              <span>Faculty Workload</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'utilization-report' ? 'active' : ''}`}
              onClick={() => onSelectTab('utilization-report')}
              id="nav-utilization-report-btn"
            >
              <PieChart size={18} />
              <span>Room Utilization</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'qr-timetables' ? 'active' : ''}`}
              onClick={() => onSelectTab('qr-timetables')}
              id="nav-qr-timetables-btn"
            >
              <QrCode size={18} />
              <span>QR Code Placards</span>
            </button>

            <div className="nav-section-title">AI & Administration</div>
            <button
              className={`nav-item ${activeTab === 'csv' ? 'active' : ''}`}
              onClick={() => onSelectTab('csv')}
              id="nav-csv-btn"
            >
              <FileSpreadsheet size={18} />
              <span>CSV Ingest & Export</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'chatbot' ? 'active' : ''}`}
              onClick={() => onSelectTab('chatbot')}
              id="nav-chatbot-btn"
            >
              <Bot size={18} />
              <span>TARA Training Center</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'backup-restore' ? 'active' : ''}`}
              onClick={() => onSelectTab('backup-restore')}
              id="nav-backup-restore-btn"
            >
              <Database size={18} />
              <span>Backup & Restore</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'audit' ? 'active' : ''}`}
              onClick={() => onSelectTab('audit')}
              id="nav-audit-btn"
            >
              <ShieldAlert size={18} />
              <span>Security & Audit Logs</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'market-research' ? 'active' : ''}`}
              onClick={() => onSelectTab('market-research')}
              id="nav-research-btn"
            >
              <TrendingUp size={18} />
              <span>Market Research</span>
            </button>
          </>
        ) : (
          <>
            <div className="nav-section-title">Faculty Portal</div>
            <button
              className={`nav-item ${activeTab === 'faculty-portal' ? 'active' : ''}`}
              onClick={() => onSelectTab('faculty-portal')}
              id="nav-teacher-portal-btn"
            >
              <UserCheck size={18} />
              <span>My Teaching Dashboard</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'timetable' ? 'active' : ''}`}
              onClick={() => onSelectTab('timetable')}
              id="nav-my-timetable-btn"
            >
              <Calendar size={18} />
              <span>My Schedule Grid</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'chatbot' ? 'active' : ''}`}
              onClick={() => onSelectTab('chatbot')}
              id="nav-teacher-chatbot-btn"
            >
              <Bot size={18} />
              <span>TARA Assistant</span>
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
            <div className="role-tag">{currentUser?.designation || (isSuperUser ? 'HOD / ADMIN' : 'TEACHER')}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
