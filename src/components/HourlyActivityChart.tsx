import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface HourlyActivityChartProps {
  data: number[];
  onSeeMore?: () => void;
}

const LABELS = [0, 3, 6, 9, 12, 15, 18, 21];

export const HourlyActivityChart: React.FC<HourlyActivityChartProps> = ({ data, onSeeMore }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const maxVal = Math.max(100, ...data);

  return (
    <div className="glass-card" style={{ padding: '18px 18px 14px', marginBottom: '16px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px',
        }}
      >
        <div>
          <h2 className="section-title">Aktivitas Hari Ini</h2>
          {activeIdx !== null && (
            <div className="subtle-label tabular" style={{ marginTop: 2, color: '#7dd3fc' }}>
              Pukul {String(activeIdx).padStart(2, '0')}:00 • Intensitas {data[activeIdx] ?? 0}%
            </div>
          )}
        </div>
        {onSeeMore && (
          <button
            type="button"
            onClick={onSeeMore}
            aria-label="Lihat statistik lengkap"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(226, 232, 240, 0.72)',
              cursor: 'pointer',
              padding: 4,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {/* 24-hour capsule bars */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(24, 1fr)',
          alignItems: 'end',
          gap: '4px',
          height: '88px',
          padding: '4px 2px 6px',
        }}
      >
        {data.map((val, idx) => {
          const pct = Math.max(5, Math.round((val / maxVal) * 100));
          const isLow = val <= 4;
          const isActive = activeIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              onClick={() => setActiveIdx((cur) => (cur === idx ? null : idx))}
              aria-label={`Jam ${String(idx).padStart(2, '0')}:00, aktivitas ${val}%`}
              style={{
                border: 'none',
                padding: 0,
                background: 'transparent',
                height: '100%',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  width: isLow ? '4px' : '6px',
                  height: isLow ? '4px' : `${pct}%`,
                  borderRadius: '999px',
                  background: isLow
                    ? 'rgba(148, 163, 184, 0.35)'
                    : 'linear-gradient(180deg, #38bdf8 0%, #60a5fa 45%, #818cf8 100%)',
                  boxShadow:
                    !isLow && (val > 40 || isActive)
                      ? '0 0 12px rgba(96, 165, 250, 0.75)'
                      : 'none',
                  transform: isActive ? 'scaleY(1.08) scaleX(1.25)' : 'scale(1)',
                  transition: 'all 0.2s ease',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* X-axis ticks */}
      <div
        className="tabular"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '4px 2px 0',
          fontSize: '0.72rem',
          color: 'rgba(186, 200, 228, 0.62)',
        }}
      >
        {LABELS.map((hr) => (
          <span key={hr}>{String(hr).padStart(2, '0')}</span>
        ))}
      </div>
    </div>
  );
};
