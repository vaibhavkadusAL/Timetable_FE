import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Building,
  Plus,
  Trash2,
  CheckCircle,
  Clock,
  Layers,
  Sparkles,
  Edit2,
  AlertCircle,
  Check,
  RefreshCw
} from 'lucide-react';
import { api } from '../services/api';

export default function AcademicSetupView({ onRefreshData }) {
  const [activeTab, setActiveTab] = useState('years'); // 'years' | 'departments'
  const [years, setYears] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // New Year Form State
  const [newYearName, setNewYearName] = useState('2026-27');
  const [newYearTerm, setNewYearTerm] = useState('ODD_SEMESTER');
  const [newYearStart, setNewYearStart] = useState('2026-07-01');
  const [newYearEnd, setNewYearEnd] = useState('2027-06-30');
  const [newYearIsCurrent, setNewYearIsCurrent] = useState(false);

  // New Department Form State
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [deptBuilding, setDeptBuilding] = useState('Main Academic Block');
  const [deptFloor, setDeptFloor] = useState('2nd Floor');
  const [deptDesc, setDeptDesc] = useState('');
  const [deptCourses, setDeptCourses] = useState(3);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [y, d] = await Promise.all([
        api.getAcademicYears(),
        api.getDepartments()
      ]);
      setYears(y || []);
      setDepartments(d || []);
    } catch (err) {
      setError(err.message || 'Failed to load academic setup data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateYear = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createAcademicYear({
        yearCode: newYearName,
        yearName: newYearName,
        term: newYearTerm || 'ODD_SEMESTER',
        startDate: newYearStart,
        endDate: newYearEnd,
        isCurrent: newYearIsCurrent
      });
      setSuccessMsg(`Academic Year ${newYearName} created successfully!`);
      setTimeout(() => setSuccessMsg(null), 4000);
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetCurrentYear = async (id) => {
    try {
      await api.setCurrentAcademicYear(id);
      setSuccessMsg('Active academic year updated.');
      setTimeout(() => setSuccessMsg(null), 3000);
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteYear = async (id) => {
    if (!window.confirm('Are you sure you want to delete this academic year?')) return;
    try {
      await api.deleteAcademicYear(id);
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createDepartment({
        code: deptCode.toUpperCase(),
        departmentCode: deptCode.toUpperCase(),
        name: deptName,
        departmentName: deptName,
        building: deptBuilding,
        floor: deptFloor,
        description: deptDesc,
        coursesCount: parseInt(deptCourses, 10) || 1
      });
      setDeptCode('');
      setDeptName('');
      setDeptDesc('');
      setSuccessMsg(`Department ${deptName} registered successfully!`);
      setTimeout(() => setSuccessMsg(null), 4000);
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteDept = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await api.deleteDepartment(id);
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="view-container" id="academic-setup-view" style={{ padding: '24px', maxWidth: '1280px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '20px', color: '#c7d2fe', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
            <Layers size={13} />
            <span>INSTITUTION HIERARCHY & STRUCTURE</span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
            Academic Setup & Structure
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
            Manage Academic Years, Departments, Semesters and Programmatic Mappings
          </p>
        </div>

        {/* Tab Toggle */}
        <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-card, #1e293b)', padding: '4px', borderRadius: '10px', border: '1px solid #334155' }}>
          <button
            onClick={() => setActiveTab('years')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'years' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : 'transparent',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            <CalendarDays size={16} />
            <span>Academic Years ({years.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('departments')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'departments' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : 'transparent',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            <Building size={16} />
            <span>Departments ({departments.length})</span>
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', borderRadius: '10px', color: '#fca5a5', fontSize: '0.88rem', marginBottom: '20px' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: '10px', color: '#86efac', fontSize: '0.88rem', marginBottom: '20px' }}>
          <CheckCircle size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tab 1: Academic Years */}
      {activeTab === 'years' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
          {/* Years List Table */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', background: '#0f172a', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>Configured Academic Cycles</h3>
              <button onClick={loadData} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>CYCLE NAME</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>TERM / SEM</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>START DATE</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>END DATE</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>STATUS</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.8rem', color: '#94a3b8', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {years.map((yr) => (
                    <tr key={yr.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: yr.isCurrent ? 'rgba(99, 102, 241, 0.08)' : 'transparent' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: '#ffffff', fontSize: '0.92rem' }}>
                        {yr.yearCode || yr.yearName || '2026-27'}
                      </td>
                      <td style={{ padding: '14px 16px', color: '#a5b4fc', fontSize: '0.82rem', fontWeight: 600 }}>
                        <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                          {yr.term || 'ODD_SEMESTER'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', color: '#cbd5e1', fontSize: '0.85rem' }}>{yr.startDate || '2026-07-01'}</td>
                      <td style={{ padding: '14px 16px', color: '#cbd5e1', fontSize: '0.85rem' }}>{yr.endDate || '2027-06-30'}</td>
                      <td style={{ padding: '14px 16px' }}>
                        {yr.isCurrent ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(34, 197, 94, 0.2)', border: '1px solid rgba(34, 197, 94, 0.4)', color: '#86efac', padding: '3px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: 700 }}>
                            <Check size={12} />
                            <span>CURRENT ACTIVE</span>
                          </span>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.78rem' }}>Inactive</span>
                        )}
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          {!yr.isCurrent && (
                            <button
                              onClick={() => handleSetCurrentYear(yr.id)}
                              style={{ padding: '4px 8px', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid rgba(99, 102, 241, 0.4)', borderRadius: '6px', color: '#c7d2fe', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                            >
                              Set Active
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteYear(yr.id)}
                            style={{ padding: '4px 6px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', color: '#f87171', cursor: 'pointer' }}
                            title="Delete year"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Year Card */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', padding: '20px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} color="#6366f1" />
              <span>Add Academic Cycle</span>
            </h3>

            <form onSubmit={handleCreateYear} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Cycle Name</label>
                <input
                  type="text"
                  value={newYearName}
                  onChange={(e) => setNewYearName(e.target.value)}
                  placeholder="e.g. 2026-27"
                  required
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Term / Semester Type</label>
                <select
                  value={newYearTerm}
                  onChange={(e) => setNewYearTerm(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                >
                  <option value="ODD_SEMESTER">Odd Semester (Jul - Dec)</option>
                  <option value="EVEN_SEMESTER">Even Semester (Jan - Jun)</option>
                  <option value="ANNUAL">Annual Academic Year</option>
                  <option value="SUMMER_TERM">Summer Term</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Start Date</label>
                <input
                  type="date"
                  value={newYearStart}
                  onChange={(e) => setNewYearStart(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>End Date</label>
                <input
                  type="date"
                  value={newYearEnd}
                  onChange={(e) => setNewYearEnd(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <input
                  type="checkbox"
                  id="setCurrentCheckbox"
                  checked={newYearIsCurrent}
                  onChange={(e) => setNewYearIsCurrent(e.target.checked)}
                />
                <label htmlFor="setCurrentCheckbox" style={{ fontSize: '0.82rem', color: '#cbd5e1', cursor: 'pointer' }}>
                  Set as current active cycle
                </label>
              </div>

              <button
                type="submit"
                style={{
                  marginTop: '8px',
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)'
                }}
              >
                Create Academic Cycle
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Departments */}
      {activeTab === 'departments' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px', alignItems: 'start' }}>
          {/* Departments Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {departments.map((dept) => (
              <div key={dept.id} style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', padding: '18px', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ padding: '4px 10px', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid rgba(99, 102, 241, 0.4)', borderRadius: '6px', color: '#c7d2fe', fontWeight: 800, fontSize: '0.82rem' }}>
                    {dept.code}
                  </div>
                  <button
                    onClick={() => handleDeleteDept(dept.id)}
                    style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                    title="Delete department"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
                  {dept.name}
                </h3>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '0 0 12px', flex: 1 }}>
                  {dept.description || 'Undergraduate and Postgraduate Academic Wing.'}
                </p>
                <div style={{ paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b' }}>
                  <span>📍 {dept.building}, {dept.floor}</span>
                  <span>📚 {dept.coursesCount || 2} Programs</span>
                </div>
              </div>
            ))}
          </div>

          {/* Add Department Form */}
          <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', padding: '20px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} color="#6366f1" />
              <span>Register Department</span>
            </h3>

            <form onSubmit={handleCreateDepartment} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Department Code</label>
                <input
                  type="text"
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  placeholder="e.g. CS, BCA, MGMT"
                  required
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Department Full Name</label>
                <input
                  type="text"
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g. Computer Applications"
                  required
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Building</label>
                  <input
                    type="text"
                    value={deptBuilding}
                    onChange={(e) => setDeptBuilding(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Floor</label>
                  <input
                    type="text"
                    value={deptFloor}
                    onChange={(e) => setDeptFloor(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Courses / Programs Count</label>
                <input
                  type="number"
                  value={deptCourses}
                  onChange={(e) => setDeptCourses(e.target.value)}
                  min="1"
                  max="20"
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>Description</label>
                <textarea
                  value={deptDesc}
                  onChange={(e) => setDeptDesc(e.target.value)}
                  rows="2"
                  placeholder="Key research domain, lab affiliations..."
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <button
                type="submit"
                style={{
                  marginTop: '6px',
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)'
                }}
              >
                Register Department
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
