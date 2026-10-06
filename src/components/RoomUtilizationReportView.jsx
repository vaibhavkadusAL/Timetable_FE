import React, { useState, useEffect } from 'react';
import {
  Building2,
  PieChart,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  Filter,
  Layers,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

const DAYS = ['ALL', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const PERIODS = [
  { label: 'All Periods', value: '' },
  { label: 'Period 1 (09:00 - 10:00)', value: '1' },
  { label: 'Period 2 (10:00 - 11:00)', value: '2' },
  { label: 'Period 3 (11:15 - 12:15)', value: '3' },
  { label: 'Period 4 (12:15 - 01:15)', value: '4' },
  { label: 'Period 5 (02:00 - 03:00)', value: '5' },
  { label: 'Period 6 (03:00 - 04:00)', value: '6' }
];

export default function RoomUtilizationReportView() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('ALL');
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const loadReport = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedDay !== 'ALL') params.dayOfWeek = selectedDay;
      if (selectedPeriod) params.periodIndex = selectedPeriod;
      const data = await api.getRoomUtilizationReport(params);
      setReport(data);
    } catch (err) {
      console.error('Failed to load room utilization report', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [selectedDay, selectedPeriod]);

  const items = report?.items || [];
  const filteredItems = items.filter((item) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      item.roomNumber?.toLowerCase().includes(term) ||
      item.building?.toLowerCase().includes(term) ||
      item.type?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="view-container" id="room-utilization-report-view" style={{ padding: '24px', maxWidth: '1280px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(14, 165, 233, 0.15)', border: '1px solid rgba(14, 165, 233, 0.3)', borderRadius: '20px', color: '#7dd3fc', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
            <Building2 size={13} />
            <span>INFRASTRUCTURE & OCCUPANCY AUDIT</span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
            Room & Laboratory Space Utilization
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
            Real-time space efficiency metrics, occupancy rates, and free room locator
          </p>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>CLASSROOM UTILIZATION</span>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
            {report?.classroomUtilizationPercentage || 0}%
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Average capacity occupied across week</span>
        </div>

        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>LABORATORY UTILIZATION</span>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#c084fc', marginTop: '4px' }}>
            {report?.labUtilizationPercentage || 0}%
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Practical session occupancy</span>
        </div>

        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>OCCUPIED TIME SLOTS</span>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
            {report?.totalOccupiedSlots || 0}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Scheduled classes</span>
        </div>

        <div style={{ background: 'var(--bg-card, #1e293b)', padding: '18px', borderRadius: '14px', border: '1px solid #334155' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>FREE SLOTS AVAILABLE</span>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>
            {report?.totalFreeSlots || 0}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Buffer capacity for adjustments</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: 'var(--bg-card, #1e293b)',
        padding: '14px 18px',
        borderRadius: '12px',
        border: '1px solid #334155',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by room number, building or type..."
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>Day:</span>
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>Period:</span>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
          >
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Utilization List */}
      <div style={{ background: 'var(--bg-card, #1e293b)', borderRadius: '14px', border: '1px solid #334155', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#0f172a', borderBottom: '2px solid #334155' }}>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>FACILITY IDENTIFIER</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>LOCATION & TYPE</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>CAPACITY</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>OCCUPIED SLOTS</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>UTILIZATION RATE</th>
                <th style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#94a3b8' }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item, idx) => {
                const util = item.utilizationRate || 0;
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: '#ffffff', fontSize: '0.92rem' }}>
                      {item.roomNumber}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{item.building}, Floor {item.floor}</div>
                      <span style={{ fontSize: '0.72rem', color: item.type === 'LAB' ? '#c084fc' : '#38bdf8', fontWeight: 600 }}>
                        {item.type}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#cbd5e1', fontSize: '0.85rem' }}>
                      {item.capacity} seats
                    </td>
                    <td style={{ padding: '14px 16px', color: '#cbd5e1', fontSize: '0.85rem' }}>
                      <strong>{item.occupiedSlots}</strong> / {item.totalSlots} slots
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '120px', height: '6px', background: '#0f172a', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${util}%`, height: '100%', background: util > 80 ? '#ef4444' : util >= 40 ? '#38bdf8' : '#22c55e' }}></div>
                        </div>
                        <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.85rem' }}>{util}%</span>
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
                        background: util >= 80 ? 'rgba(239, 68, 68, 0.2)' : util >= 30 ? 'rgba(56, 189, 248, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                        color: util >= 80 ? '#fca5a5' : util >= 30 ? '#7dd3fc' : '#86efac'
                      }}>
                        {util >= 80 ? 'High Utilization' : util >= 30 ? 'Optimal' : 'Low / Free'}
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
