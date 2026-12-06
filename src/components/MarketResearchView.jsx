import React, { useState, useEffect } from 'react';
import { TrendingUp, Building, DollarSign, Clock, ShieldCheck, CheckCircle2, Award } from 'lucide-react';
import { api } from '../services/api';

export default function MarketResearchView() {
  const [researchData, setResearchData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMarketResearch().then((data) => {
      setResearchData(data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>Loading Market Intelligence...</div>;
  }

  const { targetInstitutions, competitorComparison, roiSummary, pitchTalkingPoints } = researchData || {};

  return (
    <div className="page-stack">
      {/* Top Banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%)',
        border: '1px solid rgba(16, 185, 129, 0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <span className="badge badge-success">
                <Award size={13} /> Data Analyst Workstream (Section 5)
              </span>
              <span className="badge badge-info">
                <TrendingUp size={13} /> Regional Market Research & Sales Collateral
              </span>
            </div>
            <h2>Institutional Research & Commercial Value Proposition</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '680px', fontSize: '0.92rem' }}>
              Evidence-based market research on engineering colleges, university departments, and autonomous institutes with ROI metrics and competitor differentiation.
            </p>
          </div>
        </div>
      </div>

      {/* ROI & Key Impact Numbers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '16px' }}>
        <div className="glass-card">
          <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--danger)' }}>
            {roiSummary?.manualHoursPerSemester}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Manual Hours Lost per Sem</div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--success)' }}>
            {roiSummary?.systemTimeMinutes}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Our System Generation Time</div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>
            {roiSummary?.clashReductionRate}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Clash Elimination Rate</div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--purple)' }}>
            {roiSummary?.facultySatisfactionIncrease}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Faculty Satisfaction Score</div>
        </div>
      </div>

      {/* Target Institutional Profiles */}
      <div className="glass-panel">
        <h3 style={{ marginBottom: '16px' }}>Target Institution Profiles ({targetInstitutions?.length})</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
          {targetInstitutions?.map((inst) => (
            <div key={inst.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{inst.name}</span>
                  <span className="badge badge-info">{inst.type}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  📍 {inst.city} • Strength: <strong>{inst.studentStrength} students</strong>, {inst.facultyCount} faculty
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Infrastructure: {inst.classrooms} Classrooms, {inst.laboratories} Labs
                </div>

                <div style={{ marginTop: '10px', padding: '10px', background: 'rgba(239, 68, 68, 0.08)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--danger)' }}>CURRENT PAIN POINTS:</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{inst.painPoints}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Buyer: {inst.keyDecisionMaker}</span>
                <span className="badge badge-success" style={{ fontWeight: 700 }}>{inst.estimatedDealValue}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Competitor Analysis Matrix */}
      <div className="glass-panel">
        <h3 style={{ marginBottom: '16px' }}>Competitive Landscape & Differentiation Matrix</h3>
        <div className="table-scroll-wrap">
          <table className="timetable-table" style={{ fontSize: '0.85rem' }}>
            <thead>
              <tr>
                <th>Alternative Solution</th>
                <th>Type</th>
                <th>Pricing Tier</th>
                <th>Key Strengths</th>
                <th>Critical Gaps</th>
                <th>AMSA Advantage</th>
              </tr>
            </thead>
            <tbody>
              {competitorComparison?.map((c, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.solutionName}</td>
                  <td><span className="badge badge-info">{c.solutionType}</span></td>
                  <td>{c.approximatePricing}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{c.keyStrengths}</td>
                  <td style={{ color: 'var(--danger)' }}>{c.keyGaps}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 600 }}>{c.ourAdvantage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sales Pitch Talking Points */}
      <div className="glass-panel">
        <h3 style={{ marginBottom: '14px' }}>Key Commercial Pitch Talking Points</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {pitchTalkingPoints?.map((p, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 14px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <CheckCircle2 size={16} color="var(--success)" style={{ marginTop: '2px', flexShrink: 0 }} />
              <span style={{ fontSize: '0.88rem' }}>{p}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
