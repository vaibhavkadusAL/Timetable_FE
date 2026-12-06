import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Eye,
  Check,
  Building,
  Users,
  BookOpen,
  GraduationCap,
  Layers,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

const ENTITY_TYPES = [
  { key: 'rooms', label: 'Classrooms / Rooms', icon: Building, sample: 'RoomNumber,Building,Floor,Capacity,RoomType\n101,Main Block,1,60,CLASSROOM\n102,Main Block,1,60,CLASSROOM' },
  { key: 'labs', label: 'Laboratories', icon: Sparkles, sample: 'Name,Building,Capacity,LabType\nLab 1,Main Block,30,COMPUTER\nLab 2,Science Block,30,PHYSICS' },
  { key: 'batches', label: 'Batches / Divisions', icon: GraduationCap, sample: 'Program,Semester,Division,StudentCount\nBCA,3,A,60\nBCA,3,B,55' },
  { key: 'subjects', label: 'Subjects / Courses', icon: BookOpen, sample: 'SubjectCode,SubjectName,Course,Semester,Department,PracticalSupported\nBCA-301,Data Structures,BCA,3,Computer Applications,true\nBCA-302,Database Systems,BCA,3,Computer Applications,true' },
  { key: 'faculty', label: 'Faculty Members', icon: Users, sample: 'Username,FullName,Email,Department,Designation,MaxHours\nabhishek,Dr. Abhishek Sharma,abhishek@amsa.edu,Computer Applications,Professor,18\npriya,Prof. Priya Verma,priya@amsa.edu,Computer Applications,Assistant Professor,18' },
  { key: 'allocations', label: 'Faculty Subject Allocations', icon: Layers, sample: 'FacultyUsername,SubjectCode,BatchId,WeeklyLectures,WeeklyPracticals\nabhishek,BCA-301,1,4,2' }
];

export default function CsvDataHub({ onRefreshData }) {
  const [selectedEntity, setSelectedEntity] = useState('rooms');
  const [currentStep, setCurrentStep] = useState('upload'); // 'upload' | 'preview' | 'success'

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewResult, setPreviewResult] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loadingCommit, setLoadingCommit] = useState(false);

  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const currentEntityConfig = ENTITY_TYPES.find((e) => e.key === selectedEntity) || ENTITY_TYPES[0];

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setSelectedFile(null);
        setErrorMsg('Only .csv files are permitted.');
        return;
      }
      if (file.size === 0 || file.size > 2 * 1024 * 1024) {
        setSelectedFile(null);
        setErrorMsg('CSV file must be non-empty and under 2MB.');
        return;
      }
      setSelectedFile(file);
      setErrorMsg(null);
    }
  };

  const handleUploadAndValidate = async () => {
    if (!selectedFile) {
      setErrorMsg('Please select a CSV file to validate.');
      return;
    }
    setLoadingPreview(true);
    setErrorMsg(null);
    try {
      const result = await api.previewCsv(selectedEntity, selectedFile);
      setPreviewResult(result);
      setCurrentStep('preview');
    } catch (err) {
      setErrorMsg(err.message || 'Validation failed. Check CSV formatting.');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!selectedFile) return;
    setLoadingCommit(true);
    setErrorMsg(null);
    try {
      const result = await api.commitCsv(selectedEntity, selectedFile);
      const countText = typeof result === 'number'
        ? `Successfully committed ${result} records.`
        : (result?.message || `Successfully committed ${result?.importedCount || 'all'} records.`);
      setSuccessMsg(countText);
      setCurrentStep('success');
      if (onRefreshData) onRefreshData();
    } catch (err) {
      setErrorMsg(err.message || 'Import failed during database commit.');
    } finally {
      setLoadingCommit(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewResult(null);
    setCurrentStep('upload');
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([currentEntityConfig.sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AMSA_Sample_${currentEntityConfig.key}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadExport = async (exportType) => {
    setErrorMsg(null);
    try {
      await api.downloadCsvExport(exportType);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to download CSV export.');
    }
  };

  return (
    <div className="view-container" id="csv-import-hub-view">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '20px', color: '#c7d2fe', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
            <FileSpreadsheet size={13} />
            <span>BULK DATA PIPELINE & VALIDATION</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.3rem, 2.8vw, 1.6rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
            Excel & CSV Import/Export Center
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
            Production 4-step ingest pipeline: Upload → Parse → Validate Row Errors → Confirm Commit
          </p>
        </div>

        {/* Global Export Timetable Button */}
        <button
          onClick={() => handleDownloadExport('timetable')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
            border: 'none',
            borderRadius: '8px',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)'
          }}
        >
          <Download size={16} />
          <span>Export Solved Timetable (CSV)</span>
        </button>
      </div>

      {/* Progress Stepper */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '10px 14px',
        marginBottom: '24px',
        background: 'var(--bg-card, #1e293b)',
        padding: '14px 16px',
        borderRadius: '14px',
        border: '1px solid #334155'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: currentStep === 'upload' ? 1 : 0.6 }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: currentStep === 'upload' ? '#4f46e5' : '#334155', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>1</div>
          <span style={{ fontWeight: 600, fontSize: '0.88rem', color: currentStep === 'upload' ? '#ffffff' : '#94a3b8' }}>Upload CSV</span>
        </div>
        <ArrowRight size={16} color="#64748b" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: currentStep === 'preview' ? 1 : 0.6 }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: currentStep === 'preview' ? '#4f46e5' : '#334155', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>2</div>
          <span style={{ fontWeight: 600, fontSize: '0.88rem', color: currentStep === 'preview' ? '#ffffff' : '#94a3b8' }}>Parse & Validate</span>
        </div>
        <ArrowRight size={16} color="#64748b" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: currentStep === 'success' ? 1 : 0.6 }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: currentStep === 'success' ? '#22c55e' : '#334155', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>3</div>
          <span style={{ fontWeight: 600, fontSize: '0.88rem', color: currentStep === 'success' ? '#86efac' : '#94a3b8' }}>Confirm & Ingest</span>
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', borderRadius: '10px', color: '#fca5a5', fontSize: '0.88rem', marginBottom: '20px' }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: Upload */}
      {currentStep === 'upload' && (
        <div className="responsive-split-aside">
          {/* Entity Selector Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
              Select Entity Type
            </span>
            {ENTITY_TYPES.map((e) => {
              const Icon = e.icon;
              const isSelected = selectedEntity === e.key;
              return (
                <button
                  key={e.key}
                  onClick={() => setSelectedEntity(e.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: `1px solid ${isSelected ? '#6366f1' : '#334155'}`,
                    background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-card, #1e293b)',
                    color: isSelected ? '#ffffff' : '#cbd5e1',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <Icon size={18} color={isSelected ? '#818cf8' : '#94a3b8'} />
                  <span>{e.label}</span>
                </button>
              );
            })}
          </div>

          {/* Upload Drop Zone Card */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '16px', border: '1px solid #334155', padding: 'clamp(16px, 3vw, 28px)', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#ffffff' }}>
                  Upload {currentEntityConfig.label} CSV
                </h3>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  RFC-4180 standard comma-separated format
                </span>
              </div>
              <button
                onClick={handleDownloadSample}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 12px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid #475569',
                  borderRadius: '6px',
                  color: '#cbd5e1',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Download size={14} />
                <span>Download Sample CSV</span>
              </button>
            </div>

            {/* Drop Zone */}
            <div style={{
              border: '2px dashed #475569',
              borderRadius: '12px',
              padding: '36px 20px',
              textAlign: 'center',
              background: 'rgba(15, 23, 42, 0.4)',
              marginBottom: '20px'
            }}>
              <Upload size={40} color="#818cf8" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#ffffff', marginBottom: '4px' }}>
                {selectedFile ? selectedFile.name : 'Choose CSV file to upload'}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '16px' }}>
                {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'Drag and drop or click to browse'}
              </div>
              <label style={{
                display: 'inline-block',
                padding: '8px 18px',
                borderRadius: '8px',
                background: '#334155',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}>
                Browse Files
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {/* Sample Preview Box */}
            <div style={{ background: '#0f172a', padding: '12px 14px', borderRadius: '8px', border: '1px solid #334155', marginBottom: '20px', fontSize: '0.78rem', overflowX: 'auto' }}>
              <span style={{ color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>EXPECTED HEADERS & FORMAT:</span>
              <pre style={{ margin: 0, color: '#38bdf8', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{currentEntityConfig.sample}</pre>
            </div>

            <button
              onClick={handleUploadAndValidate}
              disabled={!selectedFile || loadingPreview}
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
                fontSize: '0.92rem',
                cursor: (!selectedFile || loadingPreview) ? 'not-allowed' : 'pointer',
                opacity: (!selectedFile || loadingPreview) ? 0.6 : 1,
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)'
              }}
            >
              {loadingPreview ? (
                <>
                  <RefreshCw size={18} className="spin-icon" />
                  <span>Parsing & Validating CSV...</span>
                </>
              ) : (
                <>
                  <Eye size={18} />
                  <span>Parse & Preview CSV Validation</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Preview & Validation Results */}
      {currentStep === 'preview' && previewResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Summary Banner */}
          <div style={{
            background: 'var(--bg-card, #1e293b)',
            padding: '20px 24px',
            borderRadius: '14px',
            border: '1px solid #334155',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#ffffff' }}>
                CSV Validation Results: {previewResult.totalRows} Total Rows
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px', marginTop: '6px', fontSize: '0.85rem' }}>
                <span style={{ color: '#86efac', fontWeight: 600 }}>✓ {previewResult.validRows} Valid</span>
                <span style={{ color: previewResult.errorRows > 0 ? '#f87171' : '#94a3b8', fontWeight: 600 }}>
                  ✕ {previewResult.errorRows} Errors Detected
                </span>
              </div>
            </div>

            <div className="hero-actions" style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleReset}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: '#334155',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                Upload Different File
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={loadingCommit || previewResult.errorRows > 0}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: previewResult.errorRows === 0 ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' : '#475569',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: (loadingCommit || previewResult.errorRows > 0) ? 'not-allowed' : 'pointer',
                  opacity: (loadingCommit || previewResult.errorRows > 0) ? 0.6 : 1,
                  boxShadow: previewResult.errorRows === 0 ? '0 4px 12px rgba(34, 197, 94, 0.4)' : 'none'
                }}
              >
                {loadingCommit ? (
                  <>
                    <RefreshCw size={16} className="spin-icon" />
                    <span>Ingesting...</span>
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    <span>Confirm & Ingest {previewResult.validRows} Records</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Row-Level Errors List if any */}
          {previewResult.rowErrors && previewResult.rowErrors.length > 0 && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', padding: '16px 20px' }}>
              <h4 style={{ margin: '0 0 10px', fontSize: '0.95rem', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} />
                <span>Row-Level Errors Found (Please fix your CSV and re-upload):</span>
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                {previewResult.rowErrors.map((err, idx) => (
                  <div key={idx} style={{ fontSize: '0.82rem', color: '#fca5a5', background: 'rgba(0,0,0,0.2)', padding: '6px 10px', borderRadius: '6px' }}>
                    <strong>Row {err.rowNumber}:</strong> {err.message} (Field: {err.field || 'General'})
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Preview Table */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', background: '#0f172a', borderBottom: '1px solid #334155', fontWeight: 700, fontSize: '0.9rem', color: '#ffffff' }}>
              Parsed Records Preview (First {previewResult.previewRows?.length || 0} rows)
            </div>
            <div className="table-scroll-wrap">
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: '10px 14px', fontSize: '0.78rem', color: '#94a3b8' }}>#</th>
                    {previewResult.headers?.map((h, idx) => (
                      <th key={idx} style={{ padding: '10px 14px', fontSize: '0.78rem', color: '#94a3b8' }}>{h.toUpperCase()}</th>
                    ))}
                    <th style={{ padding: '10px 14px', fontSize: '0.78rem', color: '#94a3b8' }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {previewResult.previewRows?.map((row, rIdx) => (
                    <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: row._hasError ? 'rgba(239, 68, 68, 0.08)' : 'transparent' }}>
                      <td style={{ padding: '10px 14px', color: '#64748b', fontSize: '0.8rem' }}>{rIdx + 1}</td>
                      {previewResult.headers?.map((h, cIdx) => (
                        <td key={cIdx} style={{ padding: '10px 14px', color: '#cbd5e1', fontSize: '0.82rem' }}>
                          {row[h] !== undefined ? String(row[h]) : '—'}
                        </td>
                      ))}
                      <td style={{ padding: '10px 14px' }}>
                        {row._hasError ? (
                          <span style={{ fontSize: '0.72rem', color: '#f87171', fontWeight: 700 }}>INVALID</span>
                        ) : (
                          <span style={{ fontSize: '0.72rem', color: '#86efac', fontWeight: 700 }}>READY</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Success Confirmation */}
      {currentStep === 'success' && (
        <div style={{
          background: 'var(--bg-card, #1e293b)',
          borderRadius: '16px',
          border: '1px solid #334155',
          padding: '48px 24px',
          textAlign: 'center',
          maxWidth: '560px',
          margin: '0 auto'
        }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <CheckCircle2 size={36} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0 0 8px' }}>
            Import Ingest Completed!
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '0.9rem', margin: '0 0 24px' }}>
            {successMsg}
          </p>
          <button
            onClick={handleReset}
            style={{
              padding: '10px 24px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Import Another Dataset
          </button>
        </div>
      )}
    </div>
  );
}
