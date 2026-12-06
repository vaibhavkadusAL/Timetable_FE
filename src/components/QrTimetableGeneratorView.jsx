import React, { useState } from 'react';
import {
  QrCode,
  Printer,
  Download,
  Building,
  GraduationCap,
  Sparkles,
  ExternalLink,
  Layers,
  Copy,
  Check
} from 'lucide-react';

export default function QrTimetableGeneratorView({ rooms = [], labs = [], batches = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('rooms'); // 'rooms' | 'labs' | 'batches'
  const [copiedUrl, setCopiedUrl] = useState(null);

  const getTargetUrl = (type, item) => {
    const origin = window.location.origin;
    if (type === 'rooms') {
      return `${origin}/timetable?room=${encodeURIComponent(item.roomNumber)}`;
    } else if (type === 'labs') {
      return `${origin}/timetable?room=${encodeURIComponent(item.labName || item.name)}`;
    } else {
      return `${origin}/timetable?batch=${item.id}`;
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const currentList = selectedCategory === 'rooms' ? rooms : selectedCategory === 'labs' ? labs : batches;

  return (
    <div className="view-container" id="qr-timetable-view">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '20px', color: '#c7d2fe', fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px' }}>
            <QrCode size={13} />
            <span>CAMPUS DIGITAL TOUCHPOINTS</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.3rem, 2.8vw, 1.6rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
            QR Code Placard Generator
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
            Generate and print physical QR code placards for classroom doors, lab stations, and student bulletin boards
          </p>
        </div>

        {/* Print Button */}
        <button
          onClick={handlePrint}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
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
          <Printer size={16} />
          <span>Print All Placards</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="tab-bar" style={{ gap: '8px', marginBottom: '24px' }}>
        <button
          onClick={() => setSelectedCategory('rooms')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: selectedCategory === 'rooms' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : '#1e293b',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer'
          }}
        >
          <Building size={16} />
          <span>Classroom QR Cards ({rooms.length})</span>
        </button>
        <button
          onClick={() => setSelectedCategory('labs')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: selectedCategory === 'labs' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : '#1e293b',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer'
          }}
        >
          <Sparkles size={16} />
          <span>Lab Facility QR Cards ({labs.length})</span>
        </button>
        <button
          onClick={() => setSelectedCategory('batches')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: selectedCategory === 'batches' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : '#1e293b',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer'
          }}
        >
          <GraduationCap size={16} />
          <span>Batch / Class QR Cards ({batches.length})</span>
        </button>
      </div>

      {/* QR Code Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
        gap: '20px'
      }}>
        {currentList.map((item, idx) => {
          const url = getTargetUrl(selectedCategory, item);
          const isCopied = copiedUrl === url;
          const title = selectedCategory === 'rooms'
            ? `Room ${item.roomNumber}`
            : selectedCategory === 'labs'
            ? (item.labName || item.name)
            : (item.batchName || `${item.course || item.program} Sem ${item.semester} (${item.section || item.division})`);

          const subtitle = selectedCategory === 'rooms'
            ? `${item.building} • Floor ${item.floor} (Cap: ${item.capacity})`
            : selectedCategory === 'labs'
            ? `${item.building} • Lab Station (Cap: ${item.capacity})`
            : `Student Strength: ${item.studentCount} Students`;

          return (
            <div
              key={idx}
              className="qr-placard-card"
              style={{
                background: '#ffffff',
                color: '#0f172a',
                borderRadius: '16px',
                padding: '24px 20px',
                textAlign: 'center',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                border: '2px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative'
              }}
            >
              <div style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '1.5px',
                color: '#4f46e5',
                textTransform: 'uppercase',
                marginBottom: '4px'
              }}>
                AMSA OVERSEAS ACADEMIC SUITE
              </div>

              <h3 style={{ margin: '0 0 2px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                {title}
              </h3>

              <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '16px' }}>
                {subtitle}
              </div>

              {/* QR Image Frame */}
              <div style={{
                width: '160px',
                height: '160px',
                background: '#f8fafc',
                border: '2px dashed #cbd5e1',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '14px',
                padding: '8px'
              }}>
                <QrCode size={140} color="#1e293b" />
              </div>

              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', marginBottom: '14px' }}>
                📱 Scan with Camera for Live Schedule
              </div>

              {/* Action Toolbar */}
              <div style={{ width: '100%', display: 'flex', gap: '6px', marginTop: 'auto' }}>
                <button
                  onClick={() => handleCopy(url)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    padding: '6px 10px',
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    color: '#334155',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {isCopied ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                  <span>{isCopied ? 'Copied' : 'Copy Link'}</span>
                </button>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '6px 10px',
                    background: '#4f46e5',
                    borderRadius: '6px',
                    color: '#ffffff',
                    textDecoration: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}
                  title="Open live timetable"
                >
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
