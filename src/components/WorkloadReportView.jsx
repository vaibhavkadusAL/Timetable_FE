import React, { useState, useEffect } from 'react';
import {
  Users,
  Briefcase,
  FileSpreadsheet,
  Download,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Search,
  BookOpen
} from 'lucide-react';
import { api } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { exportRowsToXlsx } from '../utils/exportExcel';

export default function WorkloadReportView() {
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await api.getFacultyWorkloadReport({ department: departmentFilter });
      setReportData(data || []);
    } catch {
      setReportData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [departmentFilter]);

  const filteredData = reportData.filter((f) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      f.facultyName?.toLowerCase().includes(term) ||
      f.email?.toLowerCase().includes(term) ||
      f.department?.toLowerCase().includes(term)
    );
  });

  // Export to Excel (formula-safe typed workbook)
  const handleExportExcel = async () => {
    const headers = [
      'Faculty Name', 'Email', 'Department', 'Designation',
      'Lecture Hours', 'Practical Hours', 'Total Weekly Hours', 'Max Quota',
      'Status', 'Assigned Subjects', 'Assigned Batches'
    ];
    const rows = filteredData.map((f) => [
      f.facultyName,
      f.email,
      f.department,
      f.designation,
      f.lectureHours,
      f.practicalHours,
      f.totalWeeklyHours,
      f.maxWeeklyQuota,
      f.status,
      (f.assignedSubjects || []).join('; '),
      (f.assignedBatches || []).join('; ')
    ]);

    await exportRowsToXlsx({
      headers,
      rows,
      sheetName: 'Workload_Report',
      fileName: `AMSA_Faculty_Workload_${new Date().toISOString().slice(0, 10)}.xlsx`
    });
  };

  // Export to PDF
  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(16);
    doc.text('AMSA Overseas - Faculty Workload & Distribution Audit', 14, 15);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()} | Filter: ${departmentFilter || 'All Departments'}`, 14, 22);

    const head = [['Faculty Name', 'Department', 'Designation', 'Lec (Hrs)', 'Lab (Hrs)', 'Total (Hrs)', 'Status', 'Assigned Subjects']];
    const body = filteredData.map((f) => [
      f.facultyName,
      f.department,
      f.designation,
      f.lectureHours,
      f.practicalHours,
      `${f.totalWeeklyHours} / ${f.maxWeeklyQuota}`,
      f.status,
      (f.assignedSubjects || []).slice(0, 3).join(', ')
    ]);

    autoTable(doc, {
      head,
      body,
      startY: 28,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] }
    });

    doc.save(`Faculty_Workload_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const totalLectureHours = filteredData.reduce((acc, f) => acc + (f.lectureHours || 0), 0);
  const totalPracticalHours = filteredData.reduce((acc, f) => acc + (f.practicalHours || 0), 0);
  const totalHours = totalLectureHours + totalPracticalHours;

  return (
    <div className="view-container" id="workload-report-view">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '20px', color: '#c7d2fe', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
            <Briefcase size={13} />
            <span>EXECUTIVE AUDIT REPORT</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.3rem, 2.8vw, 1.6rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
            Faculty Teaching Workload & Quota Distribution
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
            Audits assigned lecture & lab hours per professor against institutional weekly quotas
          </p>
        </div>

        {/* Action Buttons */}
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
              background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)'
            }}
          >
            <Download size={16} />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>TOTAL TEACHING FACULTY</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
            {filteredData.length}
          </div>
        </div>
        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>TOTAL LECTURE HOURS</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
            {totalLectureHours} hrs/wk
          </div>
        </div>
        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>TOTAL PRACTICAL HOURS</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#c084fc', marginTop: '4px' }}>
            {totalPracticalHours} hrs/wk
          </div>
        </div>
        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>INSTITUTION LOAD</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
            {totalHours} hrs/wk
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar" style={{
        gap: '12px',
        background: 'var(--bg-card, #1e293b)',
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #334155',
        marginBottom: '20px'
      }}>
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 0 }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by faculty name or email..."
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              borderRadius: '8px',
              background: '#0f172a',
              border: '1px solid #334155',
              color: '#fff',
              fontSize: '0.88rem',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>Department:</span>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              background: '#0f172a',
              border: '1px solid #334155',
              color: '#fff',
              fontSize: '0.85rem'
            }}
          >
            <option value="">All Departments</option>
            <option value="Computer Applications">Computer Applications</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Management Studies">Management Studies</option>
          </select>
        </div>
      </div>

      {/* Workload Table */}
      <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', overflow: 'hidden' }}>
        <div className="table-scroll-wrap">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#0f172a', borderBottom: '2px solid #334155' }}>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>FACULTY MEMBER</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>DEPARTMENT & DESIGNATION</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>LECTURE</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>LAB</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>TOTAL LOAD</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>ALLOCATED COURSES</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((f, idx) => {
                const percent = Math.min(100, Math.round((f.totalWeeklyHours / f.maxWeeklyQuota) * 100));
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.92rem' }}>{f.facultyName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{f.email}</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{f.department}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{f.designation}</div>
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#38bdf8' }}>
                      {f.lectureHours} hrs
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#c084fc' }}>
                      {f.practicalHours} hrs
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.9rem' }}>
                          {f.totalWeeklyHours}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>/ {f.maxWeeklyQuota} hrs</span>
                      </div>
                      <div style={{ width: '100px', height: '6px', background: '#0f172a', borderRadius: '3px', marginTop: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${percent}%`, height: '100%', background: percent > 90 ? '#ef4444' : percent >= 60 ? '#22c55e' : '#eab308' }}></div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {f.assignedSubjects?.map((sub, sIdx) => (
                          <span key={sIdx} style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px', color: '#cbd5e1' }}>
                            {sub}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 8px',
                        borderRadius: '12px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        background: f.status === 'Optimal Load' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                        color: f.status === 'Optimal Load' ? '#86efac' : '#fde047',
                        border: `1px solid ${f.status === 'Optimal Load' ? 'rgba(34, 197, 94, 0.4)' : 'rgba(234, 179, 8, 0.4)'}`
                      }}>
                        {f.status === 'Optimal Load' ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                        <span>{f.status}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
