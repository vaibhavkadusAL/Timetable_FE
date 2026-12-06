import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import MasterDataView from './components/MasterDataView';
import FacultyView from './components/FacultyView';
import TeacherPortalView from './components/TeacherPortalView';
import TimetableGenerationStudio from './components/TimetableGenerationStudio';
import TimetableExplorerView from './components/TimetableExplorerView';
import ManualAdjustmentStudio from './components/ManualAdjustmentStudio';
import ChatbotBenchmarkView from './components/ChatbotBenchmarkView';
import OfflineChatbotWidget from './components/OfflineChatbotWidget';
import CsvDataHub from './components/CsvDataHub';
import MarketResearchView from './components/MarketResearchView';
import AuditTrailView from './components/AuditTrailView';
import AcademicSetupView from './components/AcademicSetupView';
import WorkloadReportView from './components/WorkloadReportView';
import RoomUtilizationReportView from './components/RoomUtilizationReportView';
import QrTimetableGeneratorView from './components/QrTimetableGeneratorView';
import BackupRestoreView from './components/BackupRestoreView';
import HodLoginPage from './components/HodLoginPage';
import TeacherLoginPage from './components/TeacherLoginPage';
import StudentTimetablePublicView from './components/StudentTimetablePublicView';

const isAdminRole = (role) => role === 'ROLE_SUPER_USER' || role === 'ROLE_ADMIN' || role === 'ROLE_HOD';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('dark');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(window.location.pathname || '/');

  // Master Data Cache
  const [rooms, setRooms] = useState([]);
  const [labs, setLabs] = useState([]);
  const [batches, setBatches] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Initialize theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Handle URL navigation and browser back/forward
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (route) => {
    let path = route;
    if (route === 'hod-login') path = '/hod-login';
    else if (route === 'teacher-login') path = '/teacher-login';
    else if (route === 'public-timetable' || route === 'timetable') path = '/timetable';
    else if (route.startsWith('/')) path = route;

    window.history.pushState({}, '', path);
    setCurrentRoute(path);
  };

  // Check login on startup
  useEffect(() => {
    const savedUser = api.getCurrentUser();
    const path = window.location.pathname || '/';
    const isPublicOrLoginRoute = path === '/hod-login' || path === '/teacher-login' || path === '/timetable' || path.startsWith('/public/');

    if (savedUser) {
      setCurrentUser(savedUser);
      if (!isAdminRole(savedUser.role) && activeTab !== 'faculty-portal' && activeTab !== 'timetable' && activeTab !== 'chatbot') {
        setActiveTab('faculty-portal');
      }
      setInitializing(false);
    } else if (!isPublicOrLoginRoute) {
      // Default to initial demo login as admin for instant demo evaluation on root
      api.login('admin', 'admin123')
        .then((data) => {
          setCurrentUser(data);
        })
        .catch(() => {
          // If auto login fails, user can use login portals
        })
        .finally(() => {
          setInitializing(false);
        });
    } else {
      setInitializing(false);
    }
  }, []);

  const loadMasterData = async () => {
    setLoadingData(true);
    try {
      const [r, l, b, s, p, a, f] = await Promise.all([
        api.getRooms().catch(() => []),
        api.getLabs().catch(() => []),
        api.getBatches().catch(() => []),
        api.getSubjects().catch(() => []),
        api.getPeriods().catch(() => []),
        api.getAllocations().catch(() => []),
        api.getFaculty().catch(() => [])
      ]);
      setRooms(r || []);
      setLabs(l || []);
      setBatches(b || []);
      setSubjects(s || []);
      setPeriods(p || []);
      setAllocations(a || []);
      setFacultyList(f || []);
    } catch (err) {
      console.error('Failed to load master data', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (currentUser && isAdminRole(currentUser.role)) {
      loadMasterData();
    }
  }, [currentUser]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSwitchRole = async (username) => {
    try {
      let pass = 'Teacher@123';
      if (username === 'admin') pass = 'admin123';
      const data = await api.login(username, pass);
      setCurrentUser(data);
      const isHOD = isAdminRole(data.role);
      if (isHOD) {
        setActiveTab('dashboard');
        navigateTo('/hod/dashboard');
        loadMasterData();
      } else {
        setActiveTab('faculty-portal');
        navigateTo('/teacher/dashboard');
      }
    } catch (err) {
      alert(`Failed to switch role to ${username}: ` + err.message);
    }
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    navigateTo('/hod-login');
  };

  const handleLoginSuccess = (user, roleType = 'HOD') => {
    setCurrentUser(user);
    const isHOD = isAdminRole(user.role);
    if (isHOD) {
      setActiveTab('dashboard');
      navigateTo('/hod/dashboard');
      loadMasterData();
    } else {
      setActiveTab('faculty-portal');
      navigateTo('/teacher/dashboard');
    }
  };

  // Check if current route is a dedicated public page
  if (currentRoute === '/hod-login') {
    return (
      <HodLoginPage
        onLoginSuccess={(user) => handleLoginSuccess(user, 'HOD')}
        onNavigate={navigateTo}
      />
    );
  }

  if (currentRoute === '/teacher-login') {
    return (
      <TeacherLoginPage
        onLoginSuccess={(user) => handleLoginSuccess(user, 'TEACHER')}
        onNavigate={navigateTo}
      />
    );
  }

  if (currentRoute === '/timetable' || currentRoute.startsWith('/public/')) {
    // Parse possible room or batch query params or path
    const urlParams = new URLSearchParams(window.location.search);
    const initialRoom = urlParams.get('room') || (currentRoute.startsWith('/public/room/') ? decodeURIComponent(currentRoute.replace('/public/room/', '')) : null);
    const initialBatch = urlParams.get('batch') || (currentRoute.startsWith('/public/batch/') ? currentRoute.replace('/public/batch/', '') : null);

    return (
      <StudentTimetablePublicView
        onNavigate={navigateTo}
        initialRoom={initialRoom}
        initialBatchId={initialBatch}
      />
    );
  }

  // Wait briefly while root auto-login completes (waking backend if needed)
  if (initializing) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#e2e8f0', gap: '14px' }}>
        <div className="spinner"></div>
        <p style={{ margin: 0, fontSize: '0.95rem', color: '#94a3b8' }}>Connecting to AMSA Academic Platform...</p>
      </div>
    );
  }

  // If user is not logged in and not on public pages, show HOD login by default
  if (!currentUser) {
    return (
      <HodLoginPage
        onLoginSuccess={(user) => handleLoginSuccess(user, 'HOD')}
        onNavigate={navigateTo}
      />
    );
  }

  const isSuperUser = currentUser.role === 'ROLE_SUPER_USER' || currentUser.role === 'ROLE_ADMIN' || currentUser.role === 'ROLE_HOD';

  // Role Guard: If teacher tries to view an admin tab, redirect to faculty portal
  const effectiveTab = (!isSuperUser && (activeTab !== 'faculty-portal' && activeTab !== 'timetable' && activeTab !== 'chatbot'))
    ? 'faculty-portal'
    : activeTab;

  return (
    <div className="app-layout" id="app-root-layout">
      {/* Mobile Sidebar Drawer Backdrop */}
      <div
        className={`sidebar-backdrop ${mobileNavOpen ? 'visible' : ''}`}
        onClick={() => setMobileNavOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={effectiveTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileNavOpen(false);
        }}
        currentUser={currentUser}
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Main Content Viewport */}
      <div className="main-wrapper">
        <Navbar
          currentUser={currentUser}
          onSwitchRole={handleSwitchRole}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigate={(route) => {
            setMobileNavOpen(false);
            navigateTo(route);
          }}
          mobileMenuOpen={mobileNavOpen}
          onToggleMobileMenu={() => setMobileNavOpen((prev) => !prev)}
        />

        <main className="content-body" id="main-content-body">
          {/* HOD & Admin Views */}
          {isSuperUser && (
            <>
              {effectiveTab === 'dashboard' && (
                <DashboardView
                  rooms={rooms}
                  labs={labs}
                  batches={batches}
                  subjects={subjects}
                  faculty={facultyList}
                  onNavigate={setActiveTab}
                />
              )}

              {effectiveTab === 'academic-setup' && (
                <AcademicSetupView onRefreshData={loadMasterData} />
              )}

              {effectiveTab === 'master-data' && (
                <MasterDataView
                  rooms={rooms}
                  labs={labs}
                  batches={batches}
                  subjects={subjects}
                  periods={periods}
                  allocations={allocations}
                  onRefreshData={loadMasterData}
                />
              )}

              {effectiveTab === 'faculty' && (
                <FacultyView
                  faculty={facultyList}
                  subjects={subjects}
                  batches={batches}
                  onRefreshData={loadMasterData}
                />
              )}

              {effectiveTab === 'generation' && (
                <TimetableGenerationStudio
                  onNavigate={setActiveTab}
                  onRefreshData={loadMasterData}
                />
              )}

              {effectiveTab === 'timetable' && (
                <TimetableExplorerView
                  currentUser={currentUser}
                  batches={batches}
                  faculty={facultyList}
                  rooms={rooms}
                  labs={labs}
                />
              )}

              {effectiveTab === 'adjustments' && (
                <ManualAdjustmentStudio
                  batches={batches}
                  faculty={facultyList}
                  rooms={rooms}
                  labs={labs}
                  onRefreshData={loadMasterData}
                />
              )}

              {effectiveTab === 'workload-report' && (
                <WorkloadReportView />
              )}

              {effectiveTab === 'utilization-report' && (
                <RoomUtilizationReportView />
              )}

              {effectiveTab === 'qr-timetables' && (
                <QrTimetableGeneratorView
                  rooms={rooms}
                  labs={labs}
                  batches={batches}
                />
              )}

              {effectiveTab === 'csv' && (
                <CsvDataHub onRefreshData={loadMasterData} />
              )}

              {effectiveTab === 'chatbot' && (
                <ChatbotBenchmarkView />
              )}

              {effectiveTab === 'backup-restore' && (
                <BackupRestoreView onRefreshData={loadMasterData} />
              )}

              {effectiveTab === 'audit' && (
                <AuditTrailView />
              )}

              {effectiveTab === 'market-research' && (
                <MarketResearchView />
              )}
            </>
          )}

          {/* Teacher Views (Owner-isolated) */}
          {!isSuperUser && (
            <>
              {effectiveTab === 'faculty-portal' && (
                <TeacherPortalView currentUser={currentUser} />
              )}

              {effectiveTab === 'timetable' && (
                <TeacherPortalView currentUser={currentUser} />
              )}

              {effectiveTab === 'chatbot' && (
                <ChatbotBenchmarkView />
              )}
            </>
          )}
        </main>
      </div>

      {/* Floating Offline AI Assistant */}
      <OfflineChatbotWidget />
    </div>
  );
}
