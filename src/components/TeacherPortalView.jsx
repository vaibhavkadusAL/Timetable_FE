import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  BookOpen,
  Clock,
  Plus,
  Trash2,
  Calendar,
  Download,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Printer,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { api } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { exportRowsToXlsx } from '../utils/exportExcel';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:15 - 12:15',
  '12:15 - 01:15',
  '02:00 - 03:00',
  '03:00 - 04:00'
];

export default function TeacherPortalView({ currentUser }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'timetable' | 'preferences'
  const [profile, setProfile] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [workload, setWorkload] = useState(null);
  const [todayClasses, setTodayClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Preference Form State
  const [preferredDay, setPreferredDay] = useState('MONDAY');
  const [preferredPeriod, setPreferredPeriod] = useState(1);
  const [preferenceNote, setPreferenceNote] = useState('');

  const loadTeacherData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [profData, schedData, subjData, workData, todayData] = await Promise.all([
        api.getTeacherProfile().catch(() => ({})),
        api.getTeacherSchedule().catch(() => []),
        api.getTeacherSubjects().catch(() => []),
        api.getTeacherWorkload().catch(() => null),
        api.getTeacherTodayClasses().catch(() => [])
      ]);
      setProfile(profData);
      setSchedule(Array.isArray(schedData) ? schedData : []);
      setSubjects(Array.isArray(subjData) ? subjData : []);
      setWorkload(workData);
      const todayList = Array.isArray(todayData) ? todayData : (Array.isArray(todayData?.classes) ? todayData.classes : []);
      setTodayClasses(todayList);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load personal teacher profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeacherData();
  }, []);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    try {
      await api.updateTeacherPreferences({
        preferredDay,
        preferredPeriodNumber: parseInt(preferredPeriod, 10),
        preferenceNote
      });
      notify('Slot preferences submitted successfully to the HOD solver.');
      loadTeacherData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const getSlot = (day, pIndex) => {
    return schedule.find((s) => s.dayOfWeek === day && (s.periodNumber ?? s.periodIndex) === pIndex);
  };

  // Export Timetable PDF
  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    const title = `Teaching Schedule - ${profile?.fullName || currentUser?.fullName}`;

    doc.setFontSize(16);
    doc.text('AMSA Overseas - Faculty Teaching Schedule', 14, 15);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`${profile?.fullName} (${profile?.designation}) | Department: ${profile?.department || 'Academic'}`, 14, 22);

    const head = [['Day', 'P1 (09-10)', 'P2 (10-11)', 'P3 (11:15-12:15)', 'P4 (12:15-01:15)', 'P5 (02-03)', 'P6 (03-04)']];
    const body = DAYS.map(day => {
      const row = [day];
      for (let p = 1; p <= 6; p++) {
        const slot = getSlot(day, p);
        if (slot) {
          row.push(`${slot.subjectCode}\n${slot.batchName || ''}\n${slot.roomNumber || slot.labName || ''}`);
        } else {
          row.push('—');
        }
      }
      return row;
    });

    autoTable(doc, {
      head,
      body,
      startY: 28,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [147, 51, 234], textColor: [255, 255, 255] }
    });

    doc.save(`My_Teaching_Schedule_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // Export Timetable Excel (formula-safe typed workbook)
  const handleExportExcel = async () => {
    const headers = ['Day', 'Period', 'Subject Code', 'Subject Name', 'Batch / Class', 'Classroom / Lab', 'Type'];
    const rows = schedule.map((s) => [
      s.dayOfWeek,
      `Period ${s.periodNumber ?? s.periodIndex} (${s.timeRange || (s.startTime && s.endTime ? `${s.startTime} - ${s.endTime}` : '')})`,
      s.subjectCode,
      s.subjectName,
      s.batchName,
      s.roomNumber || s.labName || '',
      (s.isLab || s.sessionType === 'PRACTICAL' || s.labName) ? 'LAB PRACTICAL' : 'THEORY LECTURE'
    ]);

    await exportRowsToXlsx({
      headers,
      rows,
      sheetName: 'My_Schedule',
      fileName: `My_Teaching_Schedule_${new Date().toISOString().slice(0, 10)}.xlsx`
    });
  };

  return (
    <div className="view-container" id="teacher-portal-view">
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.2) 0%, rgba(236, 72, 153, 0.1) 100%)',
        borderRadius: '16px',
        border: '1px solid rgba(147, 51, 234, 0.3)',
        padding: 'clamp(16px, 3.5vw, 24px) clamp(16px, 4vw, 28px)',
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ minWidth: 0, flex: '1 1 260px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(147, 51, 234, 0.2)', border: '1px solid rgba(147, 51, 234, 0.4)', borderRadius: '20px', color: '#f3e8ff', fontSize: '0.75rem', fontWeight: 700, marginBottom: '8px' }}>
            <GraduationCap size={14} />
            <span>FACULTY SELF-SERVICE PORTAL</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.3rem, 3.2vw, 1.8rem)', fontWeight: 800, margin: '0 0 4px', letterSpacing: '-0.5px' }}>
            Welcome, {profile?.fullName || currentUser?.fullName}
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: 0, wordBreak: 'break-word' }}>
            {profile?.designation || 'Faculty'} • Department of {profile?.department || 'Computer Applications'} • Email: {profile?.email || currentUser?.username}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="tab-bar" style={{ gap: '6px', background: '#1e293b', padding: '4px', borderRadius: '10px', border: '1px solid #334155' }}>
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'overview' ? 'linear-gradient(135deg, #9333ea 0%, #c026d3 100%)' : 'transparent',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('timetable')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'timetable' ? 'linear-gradient(135deg, #9333ea 0%, #c026d3 100%)' : 'transparent',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            My Timetable
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'preferences' ? 'linear-gradient(135deg, #9333ea 0%, #c026d3 100%)' : 'transparent',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Slot Preferences
          </button>
        </div>
      </div>

      {/* Notifications/Alerts */}
      {errorMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', borderRadius: '10px', color: '#fca5a5', fontSize: '0.88rem', marginBottom: '20px' }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: '10px', color: '#86efac', fontSize: '0.88rem', marginBottom: '20px' }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Workload Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px' }}>
            <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>WEEKLY TEACHING LOAD</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#c084fc', marginTop: '4px' }}>
                {workload?.totalWeeklyHours || schedule.length} hrs
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Quota: {workload?.maxWeeklyQuota || 18} hrs max</span>
            </div>

            <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>ASSIGNED SUBJECTS</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
                {subjects.length}
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Courses in curriculum</span>
            </div>

            <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>TODAY'S CLASSES</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
                {todayClasses.length}
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Scheduled for today</span>
            </div>
          </div>

          {/* Today's Classes Spotlight */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', padding: 'clamp(14px, 3vw, 20px)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="#c084fc" />
              <span>Today's Teaching Schedule ({todayClasses.length} sessions)</span>
            </h3>

            {todayClasses.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', background: '#0f172a', borderRadius: '10px' }}>
                No classes scheduled for today. Enjoy your preparation and research time!
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: '12px' }}>
                {todayClasses.map((cls, idx) => (
                  <div key={idx} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                      <span style={{ fontSize: '0.78rem', color: '#c084fc', fontWeight: 700 }}>PERIOD {cls.periodNumber ?? cls.periodIndex}</span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{cls.timeRange || (cls.startTime && cls.endTime ? `${cls.startTime} - ${cls.endTime}` : '09:00 - 10:00')}</span>
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>
                      {cls.subjectCode}: {cls.subjectName}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '0.8rem', color: '#cbd5e1', marginTop: '4px' }}>
                      <span>🎓 Batch: {cls.batchName}</span>
                      <span>📍 {cls.roomNumber || cls.labName || 'TBD'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assigned Subjects & Batches List */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', padding: 'clamp(14px, 3vw, 20px)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={18} color="#38bdf8" />
              <span>Assigned Subjects & Batches</span>
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: '12px' }}>
              {subjects.map((sub, idx) => {
                const subj = sub.subject || sub;
                const batchName = sub.batchSection?.batchName;
                return (
                  <div key={idx} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '6px' }}>
                      <span style={{ padding: '2px 8px', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid rgba(99, 102, 241, 0.4)', borderRadius: '4px', color: '#c7d2fe', fontSize: '0.75rem', fontWeight: 700 }}>
                        {subj.subjectCode}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{subj.course} Sem {subj.semester}</span>
                    </div>
                    <h4 style={{ margin: '8px 0 4px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>
                      {subj.subjectName}
                    </h4>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      {batchName ? `${batchName} • ${sub.sessionType || 'LECTURE'}` : subj.department}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Timetable Grid */}
      {activeTab === 'timetable' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Action Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
              Weekly Teaching Schedule (Monday – Saturday)
            </div>
            <div className="hero-actions" style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={handleExportExcel}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  background: 'rgba(34, 197, 94, 0.15)',
                  border: '1px solid rgba(34, 197, 94, 0.4)',
                  borderRadius: '8px',
                  color: '#86efac',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                <FileSpreadsheet size={16} />
                <span>Export Excel</span>
              </button>
              <button
                onClick={handleExportPdf}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  background: 'linear-gradient(135deg, #9333ea 0%, #c026d3 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(147, 51, 234, 0.4)'
                }}
              >
                <Download size={16} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>

          {/* Grid Table */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', overflow: 'hidden' }}>
            <div className="table-scroll-wrap">
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
                <thead>
                  <tr style={{ background: '#0f172a', borderBottom: '2px solid #334155' }}>
                    <th style={{ padding: '14px 16px', fontSize: '0.82rem', color: '#94a3b8', width: '130px' }}>DAY</th>
                    {TIME_SLOTS.map((slot, idx) => (
                      <th key={idx} style={{ padding: '14px 12px', fontSize: '0.82rem', color: '#94a3b8', borderLeft: '1px solid #334155' }}>
                        <div>P{idx + 1}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{slot}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map((day) => (
                    <tr key={day} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: '16px', fontWeight: 700, color: '#e2e8f0', fontSize: '0.85rem', background: 'rgba(15, 23, 42, 0.4)' }}>
                        {day}
                      </td>
                      {[1, 2, 3, 4, 5, 6].map((pIdx) => {
                        const slot = getSlot(day, pIdx);
                        return (
                          <td
                            key={pIdx}
                            style={{
                              padding: '10px 12px',
                              borderLeft: '1px solid #334155',
                              verticalAlign: 'top',
                              height: '80px',
                              background: slot ? 'rgba(147, 51, 234, 0.08)' : 'transparent'
                            }}
                          >
                            {slot ? (
                              <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '3px',
                                background: (slot.isLab || slot.sessionType === 'PRACTICAL' || slot.labName) ? 'rgba(168, 85, 247, 0.25)' : 'rgba(59, 130, 246, 0.2)',
                                border: `1px solid ${(slot.isLab || slot.sessionType === 'PRACTICAL' || slot.labName) ? 'rgba(168, 85, 247, 0.4)' : 'rgba(59, 130, 246, 0.4)'}`,
                                borderRadius: '8px',
                                padding: '8px 10px',
                                height: '100%',
                                boxSizing: 'border-box'
                              }}>
                                <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#ffffff' }}>
                                  {slot.subjectCode}
                                </span>
                                <span style={{ fontSize: '0.74rem', color: '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {slot.batchName}
                                </span>
                                <div style={{ marginTop: 'auto', fontSize: '0.72rem', color: '#94a3b8' }}>
                                  📍 {slot.roomNumber || slot.labName || 'TBD'}
                                </div>
                              </div>
                            ) : (
                              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: '0.8rem' }}>
                                —
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Preferences */}
      {activeTab === 'preferences' && (
        <div className="responsive-split-wide">
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', padding: 'clamp(16px, 3vw, 24px)', minWidth: 0 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
              Declare Slot Preference
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '0 0 20px' }}>
              Preferred slots are optimized as soft constraints by the solver engine.
            </p>

            <form onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Preferred Day</label>
                <select
                  value={preferredDay}
                  onChange={(e) => setPreferredDay(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem' }}
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Preferred Period</label>
                <select
                  value={preferredPeriod}
                  onChange={(e) => setPreferredPeriod(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem' }}
                >
                  <option value="1">Period 1 (09:00 - 10:00)</option>
                  <option value="2">Period 2 (10:00 - 11:00)</option>
                  <option value="3">Period 3 (11:15 - 12:15)</option>
                  <option value="4">Period 4 (12:15 - 01:15)</option>
                  <option value="5">Period 5 (02:00 - 03:00)</option>
                  <option value="6">Period 6 (03:00 - 04:00)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Special Academic Notes</label>
                <textarea
                  value={preferenceNote}
                  onChange={(e) => setPreferenceNote(e.target.value)}
                  rows="3"
                  placeholder="e.g. Prefer morning slots for lab demonstrations..."
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <button
                type="submit"
                style={{
                  marginTop: '8px',
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #9333ea 0%, #c026d3 100%)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(147, 51, 234, 0.4)'
                }}
              >
                Submit Slot Preferences
              </button>
            </form>
          </div>

          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', padding: 'clamp(16px, 3vw, 24px)', minWidth: 0 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
              Preference Optimization Policy
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.6' }}>
              The AMSA Timetable engine prioritizes hard non-clash constraints (0 teacher collisions, 0 room double bookings, and quota compliance). Faculty slot preferences are scored with positive heuristics during the backtracking search to maximize teacher satisfaction without compromising schedule integrity.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
