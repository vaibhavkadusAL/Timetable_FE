import React, { useState, useEffect } from 'react';
import { ShieldAlert, RefreshCw, UserCheck, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

export default function AuditTrailView() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getAuditLogs();
      setLogs(Array.isArray(data) ? data : (data?.logs || []));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="page-stack">
      {/* Banner */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2>Cybersecurity & Audit Trail Monitor</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Immutable chronological log of authentication events, master data modifications, and timetable generation solver runs.
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchLogs}>
            <RefreshCw size={14} /> Refresh Logs
          </button>
        </div>
      </div>

      <div className="glass-panel">
        <h3 style={{ marginBottom: '16px' }}>Recent Audit Records ({logs.length})</h3>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No audit events recorded yet.</div>
        ) : (
          <div className="table-scroll-wrap" style={{ maxHeight: '600px', overflowY: 'auto' }}>
            <table className="timetable-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor / User</th>
                  <th>Action</th>
                  <th>Target Entity</th>
                  <th>Details & Snapshot</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{l.actor}</td>
                    <td>
                      <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>{l.action}</span>
                    </td>
                    <td>{l.entityName ? `${l.entityName} #${l.entityId || ''}` : '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{l.details}</td>
                    <td>
                      {l.status === 'SUCCESS' ? (
                        <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>SUCCESS</span>
                      ) : (
                        <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>FAILURE</span>
                      )}
                    </td>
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
