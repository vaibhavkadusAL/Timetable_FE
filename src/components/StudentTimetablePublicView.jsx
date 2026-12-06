import React, { useState, useEffect } from 'react';
import {
  School,
  Calendar,
  Clock,
  BookOpen,
  User,
  MapPin,
  QrCode,
  Printer,
  Download,
  Search,
  Filter,
  ArrowLeft,
  Shield,
  GraduationCap,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import OfflineChatbotWidget from './OfflineChatbotWidget';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:15 - 12:15',
  '12:15 - 01:15',
  '02:00 - 03:00',
  '03:00 - 04:00'
];

export default function StudentTimetablePublicView({ onNavigate, initialRoom, initialBatchId }) {
  const [structure, setStructure] = useState({ academicYears: [], departments: [], batches: [], rooms: [], labs: [] });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState(initialRoom ? 'room' : 'batch'); // 'batch' or 'room'

  const [selectedBatchId, setSelectedBatchId] = useState(initialBatchId || '');
  const [selectedRoomNumber, setSelectedRoomNumber] = useState(initialRoom || '');

  const [selectedYear, setSelectedYear] = useState('');
  const [selectedDept, setSelectedDept] = useState('');

  const [scheduleData, setScheduleData] = useState([]);
  const [fetchingSchedule, setFetchingSchedule] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  // Load structure
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await api.getPublicAcademicStructure();
        setStructure(data);

        // Set default selections
        if (data.batches && data.batches.length > 0 && !selectedBatchId && !initialRoom) {
          setSelectedBatchId(data.batches[0].id);
        }
        if (data.rooms && data.rooms.length > 0 && !selectedRoomNumber && initialRoom) {
          setSelectedRoomNumber(initialRoom);
        } else if (data.rooms && data.rooms.length > 0 && !selectedRoomNumber) {
          setSelectedRoomNumber(data.rooms[0].roomNumber);
        }
      } catch (err) {
        console.error('Failed to load public structure', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [initialRoom, initialBatchId]);

  // Fetch schedule whenever selection changes
  useEffect(() => {
    async function fetchSchedule() {
      if (viewMode === 'batch' && selectedBatchId) {
        setFetchingSchedule(true);
        try {
          const res = await api.getPublicBatchTimetable(selectedBatchId);
          setScheduleData(res.slots || []);
        } catch (err) {
          console.error(err);
          setScheduleData([]);
        } finally {
          setFetchingSchedule(false);
        }
      } else if (viewMode === 'room' && selectedRoomNumber) {
        setFetchingSchedule(true);
        try {
          const res = await api.getPublicRoomTimetable(selectedRoomNumber);
          setScheduleData(res.slots || []);
        } catch (err) {
          console.error(err);
          setScheduleData([]);
        } finally {
          setFetchingSchedule(false);
        }
      }
    }
    fetchSchedule();
  }, [viewMode, selectedBatchId, selectedRoomNumber]);

  // Find slot for day and periodNumber
  const getSlot = (day, pIndex) => {
    return scheduleData.find((s) => s.dayOfWeek === day && (s.periodNumber ?? s.periodIndex) === pIndex);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    const selectedBatch = structure.batches?.find(b => b.id == selectedBatchId);
    const title = viewMode === 'batch'
      ? `Public Timetable - Batch ${selectedBatch?.batchName || selectedBatch?.name || selectedBatchId}`
      : `Room Timetable - ${selectedRoomNumber}`;

    doc.setFontSize(16);
    doc.text('AMSA Overseas Academic Timetable', 14, 15);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(title, 14, 22);

    const head = [['Day', 'Period 1 (09-10)', 'Period 2 (10-11)', 'Period 3 (11:15-12:15)', 'Period 4 (12:15-01:15)', 'Period 5 (02-03)', 'Period 6 (03-04)']];
    const body = DAYS.map(day => {
      const row = [day];
      for (let p = 1; p <= 6; p++) {
        const slot = getSlot(day, p);
        if (slot) {
          if (viewMode === 'batch') {
            row.push(`${slot.subjectCode}\n${slot.facultyName || ''}\n${slot.roomNumber || ''}`);
          } else {
            row.push(`${slot.subjectCode}\n${slot.batchName || ''}\n${slot.facultyName || ''}`);
          }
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
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] }
    });

    doc.save(`${title.replace(/\s+/g, '_')}.pdf`);
  };

  const currentBatchObj = structure.batches?.find(b => b.id == selectedBatchId);

  return (
    <div className="public-timetable-root" style={{
      minHeight: '100vh',
      background: 'var(--bg-primary, #0f172a)',
      color: '#f8fafc',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Public Top Navbar */}
      <header style={{
        background: 'rgba(30, 41, 59, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #334155',
        padding: 'clamp(10px, 2.5vw, 14px) clamp(12px, 3.5vw, 28px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div style={{
            width: '40px',
            height: '40px',
            flexShrink: 0,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.2rem',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)'
          }}>
            A
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontSize: 'clamp(1rem, 2.6vw, 1.15rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.3px' }}>
              AMSA Timetable Portal
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Official Student & Public Academic Viewer
            </span>
          </div>
        </div>

        <div className="hero-actions" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={() => onNavigate('hod-login')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              background: 'rgba(99, 102, 241, 0.15)',
              border: '1px solid rgba(99, 102, 241, 0.4)',
              color: '#c7d2fe',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Shield size={15} />
            <span>HOD Portal</span>
          </button>
          <button
            onClick={() => onNavigate('teacher-login')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              background: 'rgba(168, 85, 247, 0.15)',
              border: '1px solid rgba(168, 85, 247, 0.4)',
              color: '#f3e8ff',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <GraduationCap size={15} />
            <span>Faculty Login</span>
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <div style={{
        padding: 'clamp(14px, 3.5vw, 28px)',
        background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.9) 100%)',
        borderBottom: '1px solid #1e293b'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.3)', borderRadius: '20px', color: '#6ee7b7', fontSize: '0.75rem', fontWeight: 700, marginBottom: '8px' }}>
                <Sparkles size={13} />
                <span>ACTIVE SEMESTER TIMETABLE</span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.35rem, 3.2vw, 1.8rem)', fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.5px' }}>
                Live Academic Schedule
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
                Select your batch or classroom to view the complete Monday to Saturday schedule.
              </p>
            </div>

            {/* Filter Toggle Buttons */}
            <div className="tab-bar" style={{ gap: '6px', background: '#1e293b', padding: '4px', borderRadius: '10px', border: '1px solid #334155' }}>
              <button
                onClick={() => setViewMode('batch')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: viewMode === 'batch' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : 'transparent',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                🎓 View by Batch / Division
              </button>
              <button
                onClick={() => setViewMode('room')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: viewMode === 'room' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : 'transparent',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                🏢 View by Room / Lab
              </button>
            </div>
          </div>

          {/* Selector Bar */}
          <div style={{
            marginTop: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            background: 'rgba(30, 41, 59, 0.7)',
            padding: 'clamp(12px, 3vw, 16px)',
            borderRadius: '12px',
            border: '1px solid #334155'
          }}>
            {viewMode === 'batch' ? (
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 10px', flex: '1 1 240px', minWidth: 0 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>
                  Select Batch / Division:
                </span>
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  style={{
                    flex: '1 1 200px',
                    width: '100%',
                    minWidth: 0,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: '#0f172a',
                    border: '1px solid #475569',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    fontWeight: 600
                  }}
                >
                  {structure.batches?.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.batchName || `${b.course || b.program} - Semester ${b.semester} (Div ${b.section || b.division})`} [{b.studentCount} Students]
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 10px', flex: '1 1 240px', minWidth: 0 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>
                  Select Classroom / Lab:
                </span>
                <select
                  value={selectedRoomNumber}
                  onChange={(e) => setSelectedRoomNumber(e.target.value)}
                  style={{
                    flex: '1 1 200px',
                    width: '100%',
                    minWidth: 0,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: '#0f172a',
                    border: '1px solid #475569',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    fontWeight: 600
                  }}
                >
                  <optgroup label="Classrooms">
                    {structure.rooms?.map(r => (
                      <option key={r.id} value={r.roomNumber}>
                        {r.roomNumber} - {r.building} Floor {r.floor} (Cap: {r.capacity})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Laboratories">
                    {structure.labs?.map(l => (
                      <option key={l.id} value={l.labName || l.name}>
                        {l.labName || l.name} - {l.building} (Cap: {l.capacity})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}

            {/* Action Buttons */}
            <div className="hero-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowQrModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 12px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <QrCode size={15} />
                <span>Show QR</span>
              </button>
              <button
                onClick={handlePrint}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 12px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Printer size={15} />
                <span>Print</span>
              </button>
              <button
                onClick={handleExportPdf}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 12px',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Download size={15} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Grid Content */}
      <div style={{ flex: 1, padding: 'clamp(12px, 3vw, 28px)', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        {fetchingSchedule ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
            <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
            <p>Loading schedule slots...</p>
          </div>
        ) : (
          <div style={{
            background: 'var(--bg-card, #1e293b)',
            borderRadius: '16px',
            border: '1px solid #334155',
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
          }}>
            {/* Table Header Details */}
            <div style={{
              padding: 'clamp(12px, 3vw, 16px) clamp(14px, 3vw, 20px)',
              background: '#0f172a',
              borderBottom: '1px solid #334155',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {viewMode === 'batch' ? 'BATCH SCHEDULE' : 'LOCATION SCHEDULE'}
                </span>
                <h3 style={{ fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', fontWeight: 700, margin: '2px 0 0', color: '#ffffff' }}>
                  {viewMode === 'batch'
                    ? (currentBatchObj ? (currentBatchObj.batchName || `${currentBatchObj.course || currentBatchObj.program} - Semester ${currentBatchObj.semester} (Division ${currentBatchObj.section || currentBatchObj.division})`) : 'Class Schedule')
                    : `Room / Lab: ${selectedRoomNumber}`}
                </h3>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', fontSize: '0.82rem', color: '#94a3b8' }}>
                <span>Total Periods: <strong>6 / Day</strong></span>
                <span>•</span>
                <span>Active Slots: <strong>{scheduleData.length}</strong></span>
              </div>
            </div>

            {/* Grid Table */}
            <div className="table-scroll-wrap">
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
                <thead>
                  <tr style={{ background: '#1e293b', borderBottom: '2px solid #334155' }}>
                    <th style={{ padding: '14px 16px', fontSize: '0.82rem', color: '#94a3b8', fontWeight: 700, width: '130px' }}>DAY</th>
                    {TIME_SLOTS.map((slot, idx) => (
                      <th key={idx} style={{ padding: '14px 12px', fontSize: '0.82rem', color: '#94a3b8', fontWeight: 700, borderLeft: '1px solid #334155' }}>
                        <div>P{idx + 1}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500 }}>{slot}</div>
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
                              background: slot ? 'rgba(99, 102, 241, 0.08)' : 'transparent'
                            }}
                          >
                            {slot ? (
                              <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '4px',
                                background: (slot.isLab || slot.sessionType === 'PRACTICAL' || slot.labName) ? 'rgba(168, 85, 247, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                                border: `1px solid ${(slot.isLab || slot.sessionType === 'PRACTICAL' || slot.labName) ? 'rgba(168, 85, 247, 0.4)' : 'rgba(59, 130, 246, 0.4)'}`,
                                borderRadius: '8px',
                                padding: '8px 10px',
                                height: '100%',
                                boxSizing: 'border-box'
                              }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#ffffff' }}>
                                    {slot.subjectCode}
                                  </span>
                                  {(slot.isLab || slot.sessionType === 'PRACTICAL' || slot.labName) && (
                                    <span style={{ fontSize: '0.65rem', background: '#9333ea', color: '#fff', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                                      LAB
                                    </span>
                                  )}
                                </div>
                                <span style={{ fontSize: '0.74rem', color: '#cbd5e1', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={slot.subjectName}>
                                  {slot.subjectName}
                                </span>
                                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8' }}>
                                  <span>👤 {slot.facultyName}</span>
                                  <span>📍 {slot.roomNumber || slot.labName}</span>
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
        )}
      </div>

      {/* QR Code Modal */}
      {showQrModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '12px'
        }}>
          <div style={{
            background: '#1e293b',
            borderRadius: '16px',
            border: '1px solid #475569',
            padding: 'clamp(18px, 4vw, 24px)',
            maxWidth: '380px',
            width: '100%',
            maxHeight: '90dvh',
            overflowY: 'auto',
            textAlign: 'center',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', color: '#ffffff' }}>
              QR Code Access
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '0 0 20px' }}>
              Scan to view this timetable directly on mobile:
            </p>

            {/* Generated QR representation */}
            <div style={{
              width: '180px',
              height: '180px',
              margin: '0 auto 20px',
              background: '#ffffff',
              padding: '12px',
              borderRadius: '12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <QrCode size={150} color="#0f172a" />
            </div>

            <div style={{ fontSize: '0.75rem', color: '#94a3b8', background: '#0f172a', padding: '8px 12px', borderRadius: '6px', wordBreak: 'break-all', marginBottom: '20px' }}>
              {window.location.origin}/timetable?{viewMode === 'batch' ? `batch=${selectedBatchId}` : `room=${encodeURIComponent(selectedRoomNumber)}`}
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                color: '#fff',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Floating TARA AI Assistant for Students & Public View */}
      <OfflineChatbotWidget />
    </div>
  );
}
