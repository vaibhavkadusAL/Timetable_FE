import React, { useState } from 'react';
import {
  Database,
  Download,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileJson,
  ShieldCheck,
  Server
} from 'lucide-react';
import { api } from '../services/api';

export default function BackupRestoreView({ onRefreshData }) {
  const [loadingExport, setLoadingExport] = useState(false);
  const [loadingRestore, setLoadingRestore] = useState(false);
  const [restoreSuccess, setRestoreSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [backupStats, setBackupStats] = useState(null);

  const handleExportBackup = async () => {
    setLoadingExport(true);
    setError(null);
    try {
      const backupData = await api.exportBackup();
      setBackupStats(backupData);

      // Trigger browser download of the JSON snapshot
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `AMSA_Timetable_Backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      setError(err.message || 'Failed to export backup data');
    } finally {
      setLoadingExport(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith('.json')) {
        setSelectedFile(null);
        setError('Only .json backup files are permitted.');
        return;
      }
      if (file.size === 0 || file.size > 5 * 1024 * 1024) {
        setSelectedFile(null);
        setError('Backup JSON file must be non-empty and under 5MB.');
        return;
      }
      setError(null);
      setSelectedFile(file);
    }
  };

  const handleRestoreBackup = async () => {
    if (!selectedFile) {
      setError('Please select a valid JSON backup file first.');
      return;
    }
    if (!window.confirm('WARNING: Restoring this backup will replace current master data and timetable entries. Are you sure you wish to proceed?')) {
      return;
    }

    setLoadingRestore(true);
    setError(null);
    setRestoreSuccess(null);

    try {
      const fileReader = new FileReader();
      fileReader.readAsText(selectedFile, 'UTF-8');
      fileReader.onload = async (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (!parsed || typeof parsed !== 'object' || parsed.system !== 'AMSA Overseas Timetable Management System') {
            throw new Error('Unrecognized backup snapshot structure.');
          }
          const res = await api.restoreBackup(parsed);
          setRestoreSuccess(res.message || 'Application backup restored successfully.');
          setSelectedFile(null);
          if (onRefreshData) onRefreshData();
        } catch (subErr) {
          setError('Invalid JSON format or corrupted snapshot: ' + subErr.message);
        } finally {
          setLoadingRestore(false);
        }
      };
    } catch (err) {
      setError(err.message);
      setLoadingRestore(false);
    }
  };

  return (
    <div className="view-container" id="backup-restore-view">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '20px', color: '#c7d2fe', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
            <Database size={13} />
            <span>DISASTER RECOVERY & ARCHIVAL</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.3rem, 2.8vw, 1.6rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
            System Backup & Data Restoration Center
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
            Export comprehensive application-level snapshots containing master entities, faculty allocations, and generated timetables
          </p>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', borderRadius: '10px', color: '#fca5a5', fontSize: '0.88rem', marginBottom: '20px' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}
      {restoreSuccess && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: '10px', color: '#86efac', fontSize: '0.88rem', marginBottom: '20px' }}>
          <CheckCircle2 size={18} />
          <span>{restoreSuccess}</span>
        </div>
      )}

      {/* Grid of Backup Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '20px' }}>
        {/* Card 1: Create & Export Backup */}
        <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '16px', border: '1px solid #334155', padding: 'clamp(16px, 3vw, 24px)', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Download size={22} color="#818cf8" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#ffffff' }}>Create & Export Backup</h3>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Full Application JSON Snapshot</span>
            </div>
          </div>

          <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.5', margin: '0 0 16px' }}>
            Generates a self-contained archive of your academic configuration, including departments, academic cycles, rooms, laboratories, batches, subjects, faculty mappings, and solved timetable entries.
          </p>

          <div style={{ background: '#0f172a', padding: '14px', borderRadius: '10px', border: '1px solid #334155', marginBottom: '20px', fontSize: '0.8rem', color: '#94a3b8' }}>
            <div style={{ fontWeight: 600, color: '#e2e8f0', marginBottom: '6px' }}>Included in snapshot:</div>
            <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Academic Years & Departments</li>
              <li>Rooms & Laboratories Capacity</li>
              <li>Batch Sections & Student Counts</li>
              <li>Subjects & Weekly Hour Quotas</li>
              <li>Faculty Accounts & Workload Rules</li>
              <li>Active Timetable Schedule Grid</li>
            </ul>
          </div>

          <button
            onClick={handleExportBackup}
            disabled={loadingExport}
            style={{
              marginTop: 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: loadingExport ? 'not-allowed' : 'pointer',
              opacity: loadingExport ? 0.7 : 1,
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)'
            }}
          >
            {loadingExport ? (
              <>
                <RefreshCw size={16} className="spin-icon" />
                <span>Generating Snapshot...</span>
              </>
            ) : (
              <>
                <Download size={18} />
                <span>Export & Download Backup JSON</span>
              </>
            )}
          </button>
        </div>

        {/* Card 2: Restore from Backup */}
        <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '16px', border: '1px solid #334155', padding: 'clamp(16px, 3vw, 24px)', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(234, 179, 8, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UploadCloud size={22} color="#facc15" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#ffffff' }}>Restore System Snapshot</h3>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Load from Archive JSON File</span>
            </div>
          </div>

          <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.5', margin: '0 0 16px' }}>
            Upload an existing AMSA JSON backup file to restore database entities. All data will be parsed, verified against schema integrity, and committed atomically.
          </p>

          <div style={{
            border: '2px dashed #475569',
            borderRadius: '10px',
            padding: '24px 16px',
            textAlign: 'center',
            marginBottom: '20px',
            background: 'rgba(15, 23, 42, 0.5)'
          }}>
            <FileJson size={36} color="#94a3b8" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '8px' }}>
              {selectedFile ? selectedFile.name : 'Select a .json backup file'}
            </div>
            <label style={{
              display: 'inline-block',
              padding: '6px 14px',
              borderRadius: '6px',
              background: '#334155',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}>
              Browse JSON File
              <input
                type="file"
                accept=".json"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          <button
            onClick={handleRestoreBackup}
            disabled={!selectedFile || loadingRestore}
            style={{
              marginTop: 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: (!selectedFile || loadingRestore) ? 'not-allowed' : 'pointer',
              opacity: (!selectedFile || loadingRestore) ? 0.6 : 1,
              boxShadow: '0 4px 12px rgba(217, 119, 6, 0.4)'
            }}
          >
            {loadingRestore ? (
              <>
                <RefreshCw size={16} className="spin-icon" />
                <span>Restoring Data...</span>
              </>
            ) : (
              <>
                <UploadCloud size={18} />
                <span>Confirm & Restore Snapshot</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
