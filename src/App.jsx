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
import AuthModal from './components/AuthModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('dark');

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

  // Check login on startup
  useEffect(() => {
    const savedUser = api.getCurrentUser();
    if (savedUser) {
      setCurrentUser(savedUser);
      if (savedUser.role !== 'ROLE_SUPER_USER') {
        setActiveTab('timetable');
      }
    } else {
      // Auto login as demo Super User on initial load for instant demoing!
      api.login('admin', 'admin123')
        .then((data) => {
          setCurrentUser(data);
          loadMasterData();
        })
        .catch(() => {
          // fallback to auth modal if not auto-logged
        });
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
    if (currentUser) {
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
      if (data.role === 'ROLE_SUPER_USER') {
        setActiveTab('dashboard');
      } else {
        setActiveTab('timetable');
      }
      loadMasterData();
    } catch (err) {
      alert(`Failed to switch role to ${username}: ` + err.message);
    }
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'ROLE_SUPER_USER') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('timetable');
    }
    loadMasterData();
  };

  return (
    <div className="app-layout" id="app-root-layout">
      {/* Show Auth Modal if not logged in */}
      {!currentUser && (
        <AuthModal onLoginSuccess={handleLoginSuccess} />
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
      />

      {/* Main Content Viewport */}
      <div className="main-wrapper">
        <Navbar
          currentUser={currentUser}
          onSwitchRole={handleSwitchRole}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="content-body" id="main-content-body">
          {/* Tab 1: Dashboard */}
          {activeTab === 'dashboard' && (
            <DashboardView
              rooms={rooms}
              labs={labs}
              batches={batches}
              subjects={subjects}
              faculty={facultyList}
              onNavigate={setActiveTab}
            />
          )}

          {/* Tab 2: Master Data */}
          {activeTab === 'master-data' && (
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

          {/* Tab 3: Faculty Management */}
          {activeTab === 'faculty' && (
            <FacultyView
              faculty={facultyList}
              subjects={subjects}
              batches={batches}
              onRefreshData={loadMasterData}
            />
          )}

          {/* Tab 4: Teacher Self-Service Portal */}
          {activeTab === 'faculty-portal' && (
            <TeacherPortalView
              currentUser={currentUser}
              subjects={subjects}
              batches={batches}
            />
          )}

          {/* Tab 5: Timetable Generation */}
          {activeTab === 'generation' && (
            <TimetableGenerationStudio
              onNavigate={setActiveTab}
              onRefreshData={loadMasterData}
            />
          )}

          {/* Tab 6: Timetable Explorer */}
          {activeTab === 'timetable' && (
            <TimetableExplorerView
              currentUser={currentUser}
              batches={batches}
              faculty={facultyList}
              rooms={rooms}
              labs={labs}
            />
          )}

          {/* Tab 7: Manual Adjustment Studio */}
          {activeTab === 'adjustments' && (
            <ManualAdjustmentStudio
              batches={batches}
              faculty={facultyList}
              rooms={rooms}
              labs={labs}
              onRefreshData={loadMasterData}
            />
          )}

          {/* Tab 8: Offline AI / NLP Arena */}
          {activeTab === 'chatbot' && (
            <ChatbotBenchmarkView />
          )}

          {/* Tab 9: CSV Hub */}
          {activeTab === 'csv' && (
            <CsvDataHub onRefreshData={loadMasterData} />
          )}

          {/* Tab 10: Market Research / Sales Pitch */}
          {activeTab === 'market-research' && (
            <MarketResearchView />
          )}

          {/* Tab 11: Cybersecurity & Audit Trail */}
          {activeTab === 'audit' && (
            <AuditTrailView />
          )}
        </main>
      </div>

      {/* Floating Offline AI Assistant */}
      <OfflineChatbotWidget />
    </div>
  );
}
