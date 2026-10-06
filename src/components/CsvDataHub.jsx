import React, { useState } from 'react';
import { FileSpreadsheet, Download, Upload, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { api } from '../services/api';

export default function CsvDataHub({ onRefreshData }) {
  const [importing, setImporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setErrorMsg(null);
    setTimeout(() => setSuccessMsg(null), 4000);
  };
  const notifyErr = (err) => {
    setErrorMsg(err.message || String(err));
    setSuccessMsg(null);
    setTimeout(() => setErrorMsg(null), 5000);
  };

  const handleDownloadTimetableCsv = () => {
    window.open(api.exportTimetableCsvUrl, '_blank');
  };

  const handleImportRooms = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const res = await api.importRoomsCsv(file);
      notify(res.message || 'Rooms imported successfully.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handleImportSubjects = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const res = await api.importSubjectsCsv(file);
      notify(res.message || 'Subjects imported successfully.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Banner */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2>CSV Data Portability & Bulk Sync Hub</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Import and export institutional master data and generated timetables via standard RFC-4180 CSV without editing source code.
            </p>
          </div>
          <button className="btn btn-primary" onClick={handleDownloadTimetableCsv} id="btn-export-full-csv">
            <Download size={16} /> Export Full Timetable CSV
          </button>
        </div>

        {successMsg && (
          <div className="badge badge-success" style={{ marginTop: '14px', width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="badge badge-danger" style={{ marginTop: '14px', width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Import Classrooms Card */}
        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Upload size={22} />
            </div>
            <div>
              <h3>Import Classrooms (CSV)</h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Headers: RoomNumber, Building, Floor, Capacity, RoomType</div>
            </div>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Bulk upload or update classroom inventories directly from institutional spreadsheets.
          </p>

          <label className="btn btn-outline" style={{ width: '100%', cursor: 'pointer' }}>
            <Upload size={16} /> Select Rooms CSV File
            <input type="file" accept=".csv" onChange={handleImportRooms} style={{ display: 'none' }} disabled={importing} />
          </label>
        </div>

        {/* Import Subjects Card */}
        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-md)', background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Upload size={22} />
            </div>
            <div>
              <h3>Import Subjects (CSV)</h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Headers: SubjectCode, SubjectName, Course, Semester, Department, PracticalSupported</div>
            </div>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Bulk upload curriculum subjects and lab configurations from academic catalogs.
          </p>

          <label className="btn btn-outline" style={{ width: '100%', cursor: 'pointer' }}>
            <Upload size={16} /> Select Subjects CSV File
            <input type="file" accept=".csv" onChange={handleImportSubjects} style={{ display: 'none' }} disabled={importing} />
          </label>
        </div>
      </div>
    </div>
  );
}
