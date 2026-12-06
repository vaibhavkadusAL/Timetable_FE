import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Download,
  Printer,
  FileSpreadsheet,
  FileText,
  Filter,
  Building,
  FlaskConical,
  Users,
  BookOpen,
  Layers,
  Sparkles
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { api } from '../services/api';

export default function TimetableExplorerView({
  currentUser,
  batches,
  faculty,
  rooms,
  labs
}) {
  const isSuperUser = currentUser?.role === 'ROLE_SUPER_USER';

  const [scopeType, setScopeType] = useState(isSuperUser ? 'CLASS' : 'TEACHER');
  const [selectedScopeId, setSelectedScopeId] = useState(
    isSuperUser ? (batches?.[0]?.id || 1) : (currentUser?.id || 1)
  );
  const [dayFilter, setDayFilter] = useState('ALL');

  const [gridData, setGridData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchGrid = async () => {
    setLoading(true);
    try {
      const data = await api.getTimetableGrid(scopeType, selectedScopeId);
      setGridData(data);
    } catch (err) {
      console.error('Failed to load grid', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isSuperUser && currentUser?.id) {
      setScopeType('TEACHER');
      setSelectedScopeId(currentUser.id);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchGrid();
  }, [scopeType, selectedScopeId]);

  // Export to PDF
  const handleExportPdf = () => {
    if (!gridData) return;
    const doc = new jsPDF('landscape');

    doc.setFontSize(16);
    doc.setTextColor(33, 37, 41);
    doc.text(`AMSA Overseas - Academic Timetable Schedule`, 14, 15);
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(`${gridData.scopeName} (${gridData.scopeSubtitle || ''})`, 14, 22);

    const headers = ['Day', ...gridData.periods.map(p => `P${p.periodNumber} (${p.startTime}-${p.endTime})`)];

    const body = gridData.days.map(day => {
      const row = [day];
      gridData.periods.forEach(p => {
        const key = `${day}_${p.periodNumber}`;
        const slots = gridData.grid[key] || [];
        if (slots.length === 0) {
          row.push('—');
        } else {
          const text = slots.map(s =>
            `${s.subjectName}\n[${s.facultyName}]\n${s.roomNumber || s.labName || ''}`
          ).join('\n---\n');
          row.push(text);
        }
      });
      return row;
    });

    autoTable(doc, {
      startY: 28,
      head: [headers],
      body: body,
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 3, valign: 'middle' },
      columnStyles: { 0: { fontStyle: 'bold', fillColor: [241, 245, 249] } }
    });

    doc.save(`${gridData.scopeName.replace(/\s+/g, '_')}_Timetable.pdf`);
  };

  // Export to Excel
  const handleExportExcel = () => {
    if (!gridData) return;
    const headers = ['Day', ...gridData.periods.map(p => `Period ${p.periodNumber} (${p.startTime}-${p.endTime})`)];
    const data = [headers];

    gridData.days.forEach(day => {
      const row = [day];
      gridData.periods.forEach(p => {
        const key = `${day}_${p.periodNumber}`;
        const slots = gridData.grid[key] || [];
        if (slots.length === 0) {
          row.push('Free');
        } else {
          row.push(slots.map(s => `${s.subjectName} (${s.facultyName}, ${s.roomNumber || s.labName})`).join('; '));
        }
      });
      data.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Timetable');
    XLSX.writeFile(wb, `${gridData.scopeName.replace(/\s+/g, '_')}_Timetable.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  const daysToRender = dayFilter === 'ALL'
    ? (gridData?.days || ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'])
    : [dayFilter];

  return (
    <div className="page-stack">
      {/* Top Filter & Scope Selector Toolbar */}
      <div className="glass-panel">
        <div className="hero-header-row">
          <div style={{ minWidth: 0 }}>
            <h2>Academic Timetable Explorer</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Filter by class batch, teaching faculty, classroom, or specialized laboratory.
            </p>
          </div>

          <div className="hero-actions" style={{ gap: '10px' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleExportPdf} title="Download PDF Format">
              <FileText size={15} /> Export PDF
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleExportExcel} title="Download Excel XLSX">
              <FileSpreadsheet size={15} /> Export Excel
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handlePrint} title="Browser Print View">
              <Printer size={15} /> Print
            </button>
          </div>
        </div>

        {/* Scope Selectors (Super User only) */}
        {isSuperUser && (
          <div className="filter-bar" style={{ gap: '12px', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <div className="tab-bar" style={{ gap: '6px' }}>
              <button
                className={`btn btn-sm ${scopeType === 'CLASS' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setScopeType('CLASS'); setSelectedScopeId(batches?.[0]?.id || 1); }}
              >
                <Layers size={14} /> Class / Batch
              </button>
              <button
                className={`btn btn-sm ${scopeType === 'TEACHER' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setScopeType('TEACHER'); setSelectedScopeId(faculty?.[0]?.id || 1); }}
              >
                <Users size={14} /> Teacher / Faculty
              </button>
              <button
                className={`btn btn-sm ${scopeType === 'ROOM' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setScopeType('ROOM'); setSelectedScopeId(rooms?.[0]?.id || 1); }}
              >
                <Building size={14} /> Classroom
              </button>
              <button
                className={`btn btn-sm ${scopeType === 'LAB' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setScopeType('LAB'); setSelectedScopeId(labs?.[0]?.id || 1); }}
              >
                <FlaskConical size={14} /> Laboratory
              </button>
              <button
                className={`btn btn-sm ${scopeType === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setScopeType('ALL'); setSelectedScopeId(1); }}
              >
                <Sparkles size={14} /> Master Matrix (All)
              </button>
            </div>

            {/* Entity Dropdown */}
            {scopeType === 'CLASS' && (
              <select
                className="form-select"
                style={{ width: '100%', maxWidth: '280px', flex: '1 1 200px' }}
                value={selectedScopeId}
                onChange={(e) => setSelectedScopeId(e.target.value)}
              >
                {batches?.map(b => (
                  <option key={b.id} value={b.id}>{b.batchName}</option>
                ))}
              </select>
            )}

            {scopeType === 'TEACHER' && (
              <select
                className="form-select"
                style={{ width: '100%', maxWidth: '280px', flex: '1 1 200px' }}
                value={selectedScopeId}
                onChange={(e) => setSelectedScopeId(e.target.value)}
              >
                {faculty?.map(f => (
                  <option key={f.id} value={f.id}>{f.fullName} ({f.designation})</option>
                ))}
              </select>
            )}

            {scopeType === 'ROOM' && (
              <select
                className="form-select"
                style={{ width: '100%', maxWidth: '280px', flex: '1 1 200px' }}
                value={selectedScopeId}
                onChange={(e) => setSelectedScopeId(e.target.value)}
              >
                {rooms?.map(r => (
                  <option key={r.id} value={r.id}>{r.roomNumber} - {r.building}</option>
                ))}
              </select>
            )}

            {scopeType === 'LAB' && (
              <select
                className="form-select"
                style={{ width: '100%', maxWidth: '280px', flex: '1 1 200px' }}
                value={selectedScopeId}
                onChange={(e) => setSelectedScopeId(e.target.value)}
              >
                {labs?.map(l => (
                  <option key={l.id} value={l.id}>{l.labName} - {l.building}</option>
                ))}
              </select>
            )}

            {/* Day Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 160px', justifyContent: 'flex-end' }}>
              <Filter size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              <select
                className="form-select"
                style={{ width: '100%', maxWidth: '180px' }}
                value={dayFilter}
                onChange={(e) => setDayFilter(e.target.value)}
              >
                <option value="ALL">All Days</option>
                <option value="MONDAY">Monday</option>
                <option value="TUESDAY">Tuesday</option>
                <option value="WEDNESDAY">Wednesday</option>
                <option value="THURSDAY">Thursday</option>
                <option value="FRIDAY">Friday</option>
                <option value="SATURDAY">Saturday</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Timetable Interactive Grid */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ color: 'var(--text-primary)' }}>{gridData?.scopeName || 'Loading Schedule...'}</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--accent-secondary)' }}>
              {gridData?.scopeSubtitle}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <span className="badge badge-success">Theory: 1h Slot</span>
            <span className="badge badge-purple">Lab Practical: 2h Block</span>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading timetable matrix...
          </div>
        ) : !gridData || gridData.allSlots?.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
            No scheduled sessions found for this selection. Please run <strong>Timetable Generation</strong>.
          </div>
        ) : (
          <div className="timetable-matrix-container">
            <table className="timetable-table">
              <thead>
                <tr>
                  <th className="day-header">Day</th>
                  {gridData.periods?.map((p) => (
                    <th key={p.periodNumber}>
                      <div>Period {p.periodNumber}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        {p.startTime} - {p.endTime}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {daysToRender.map((day) => (
                  <tr key={day}>
                    <td className="day-header" style={{ verticalAlign: 'middle', fontWeight: 800 }}>
                      {day}
                    </td>

                    {gridData.periods?.map((p) => {
                      const key = `${day}_${p.periodNumber}`;
                      const slotsInCell = gridData.grid?.[key] || [];

                      return (
                        <td key={p.periodNumber} style={{ verticalAlign: 'top', minWidth: '150px' }}>
                          {slotsInCell.length === 0 ? (
                            <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', opacity: 0.4 }}>
                              — Free —
                            </div>
                          ) : (
                            slotsInCell.map((slot) => (
                              <div
                                key={slot.id}
                                className={`slot-card ${slot.sessionType === 'PRACTICAL' ? 'practical' : ''}`}
                              >
                                <div className="slot-subject">{slot.subjectName}</div>

                                <div className="slot-meta">
                                  {scopeType !== 'TEACHER' && (
                                    <span>👤 {slot.facultyName}</span>
                                  )}
                                  {scopeType !== 'CLASS' && (
                                    <span>👥 {slot.batchName}</span>
                                  )}
                                </div>

                                <div className="slot-meta" style={{ marginTop: '4px' }}>
                                  {slot.roomNumber && (
                                    <span className="badge badge-info" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                                      🏛 {slot.roomNumber}
                                    </span>
                                  )}
                                  {slot.labName && (
                                    <span className="badge badge-purple" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                                      🧪 {slot.labName}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
