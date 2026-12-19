import React, { useState } from 'react';
import { TrendingDown, TrendingUp, Sparkles, Moon, Footprints, Droplets, Scale } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { JournalFeed } from '../components/JournalFeed';
import { ModalType } from '../components/HealthModals';
import { formatDurationHM, formatNumberID, getShortDayName } from '../utils/calculations';

interface StatistikViewProps {
  onOpenModal: (m: ModalType) => void;
}

export const StatistikView: React.FC<StatistikViewProps> = ({ onOpenModal }) => {
  const { state, availableDates } = useHealth();
  const [subTab, setSubTab] = useState<'statistik' | 'jurnal'>('statistik');
  const [selectedMetric, setSelectedMetric] = useState<'steps' | 'calories' | 'water'>('steps');
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const datesAsc = [...availableDates].sort();
  const recordsAsc = datesAsc.map((d) => state.records[d]);

  const avgSteps = Math.round(
    recordsAsc.reduce((s, r) => s + r.steps, 0) / Math.max(1, recordsAsc.length),
  );
  const avgSleepMin = Math.round(
    recordsAsc.reduce((s, r) => s + r.sleep.durationMinutes, 0) / Math.max(1, recordsAsc.length),
  );
  const avgWater = Math.round(
    recordsAsc.reduce((s, r) => s + r.waterMl, 0) / Math.max(1, recordsAsc.length),
  );

  const weights = [...state.weightHistory].sort((a, b) => a.date.localeCompare(b.date));
  const weightDelta =
    weights.length >= 2
      ? Number((weights[weights.length - 1].weightKg - weights[0].weightKg).toFixed(1))
      : 0;

  const getMetricValue = (r: (typeof recordsAsc)[number]) => {
    if (selectedMetric === 'steps') return r.steps;
    if (selectedMetric === 'calories') return r.activeCalories;
    return r.waterMl;
  };

  const maxBar = Math.max(1, ...recordsAsc.map(getMetricValue));

  const wValues = weights.map((w) => w.weightKg);
  const minW = Math.min(...wValues, state.targets.targetWeightKg) - 1;
  const maxW = Math.max(...wValues, state.targets.targetWeightKg) + 1;
  const chartW = 340;
  const chartH = 120;
  const padX = 16;
  const padY = 14;

  const weightPoints = weights.map((w, i) => {
    const x =
      weights.length === 1
        ? chartW / 2
        : padX + (i / (weights.length - 1)) * (chartW - padX * 2);
    const y = padY + ((maxW - w.weightKg) / Math.max(1, maxW - minW)) * (chartH - padY * 2);
    return { x, y, ...w };
  });

  const targetY =
    padY + ((maxW - state.targets.targetWeightKg) / Math.max(1, maxW - minW)) * (chartH - padY * 2);

  const polylinePoints = weightPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints =
    weightPoints.length > 0
      ? `${weightPoints[0].x},${chartH} ${polylinePoints} ${weightPoints[weightPoints.length - 1].x},${chartH}`
      : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>
            {subTab === 'statistik' ? 'Statistik Kesehatan' : 'Jurnal Aktivitas'}
          </h1>
          <p className="subtle-label" style={{ margin: '4px 0 0' }}>
            {subTab === 'statistik'
              ? 'Ringkasan tren 7 hari & progres berat badan'
              : 'Linimasa lengkap olahraga, berkendara, tidur & nutrisi'}
          </p>
        </div>
      </div>

      {/* Google Fit-style Segmented Toggle: Statistik | Jurnal */}
      <div
        className="glass-card"
        style={{
          padding: 4,
          borderRadius: 18,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 4,
        }}
      >
        {(
          [
            ['statistik', 'Statistik'],
            ['jurnal', 'Jurnal'],
          ] as const
        ).map(([id, label]) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              style={{
                border: '1px solid',
                borderColor: active ? 'rgba(147,197,253,0.34)' : 'transparent',
                background: active ? 'rgba(96,165,250,0.2)' : 'transparent',
                color: active ? '#f8fafc' : 'rgba(203,213,225,0.68)',
                borderRadius: 14,
                padding: '9px 0',
                fontFamily: 'inherit',
                fontSize: '0.86rem',
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {subTab === 'jurnal' ? (
        <JournalFeed onOpenModal={onOpenModal} />
      ) : (
        <>

      {/* 2x2 Averages Grid — cohesive white/ice-blue */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="glass-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <Footprints size={15} color="#93c5fd" />
            <span className="muted-text">Rata-rata Langkah</span>
          </div>
          <div className="tabular" style={{ fontSize: '1.24rem', fontWeight: 700 }}>
            {formatNumberID(avgSteps)}
          </div>
          <div className="muted-text">per hari</div>
        </div>

        <div className="glass-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <Moon size={15} color="#93c5fd" />
            <span className="muted-text">Rata-rata Tidur</span>
          </div>
          <div className="tabular" style={{ fontSize: '1.24rem', fontWeight: 700 }}>
            {formatDurationHM(avgSleepMin)}
          </div>
          <div className="muted-text">target {state.targets.sleepHours}j/malam</div>
        </div>

        <div className="glass-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <Droplets size={15} color="#93c5fd" />
            <span className="muted-text">Rata-rata Air</span>
          </div>
          <div className="tabular" style={{ fontSize: '1.24rem', fontWeight: 700 }}>
            {formatNumberID(avgWater)} <span style={{ fontSize: '0.78rem', fontWeight: 500 }}>ml</span>
          </div>
          <div className="muted-text">target {formatNumberID(state.targets.waterMl)} ml</div>
        </div>

        <div className="glass-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <Scale size={15} color="#93c5fd" />
            <span className="muted-text">Perubahan Berat</span>
          </div>
          <div
            className="tabular"
            style={{
              fontSize: '1.24rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              color: '#f8fafc',
            }}
          >
            {weightDelta <= 0 ? <TrendingDown size={17} color="#7dd3fc" /> : <TrendingUp size={17} color="#93c5fd" />}
            {weightDelta > 0 ? '+' : ''}
            {formatNumberID(weightDelta, 1)} kg
          </div>
          <div className="muted-text">target {formatNumberID(state.targets.targetWeightKg, 1)} kg</div>
        </div>
      </div>

      {/* 7-Day Activity Bar Chart */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <h2 className="section-title">Grafik 7 Hari</h2>
          <div style={{ display: 'flex', gap: 6 }}>
            {(
              [
                ['steps', 'Langkah'],
                ['calories', 'Kalori'],
                ['water', 'Air'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedMetric(key)}
                style={{
                  border: '1px solid',
                  borderColor: selectedMetric === key ? 'rgba(147,197,253,0.42)' : 'rgba(255,255,255,0.1)',
                  background: selectedMetric === key ? 'rgba(96,165,250,0.2)' : 'rgba(255,255,255,0.04)',
                  color: selectedMetric === key ? '#e0f2fe' : 'rgba(203,213,225,0.7)',
                  borderRadius: 999,
                  padding: '4px 10px',
                  fontSize: '0.73rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${recordsAsc.length}, 1fr)`,
            alignItems: 'end',
            gap: 8,
            height: 128,
            paddingTop: 18,
          }}
        >
          {recordsAsc.map((r) => {
            const val = getMetricValue(r);
            const hPct = Math.max(10, Math.round((val / maxBar) * 100));
            const isHover = hoveredDay === r.date;
            return (
              <div
                key={r.date}
                onMouseEnter={() => setHoveredDay(r.date)}
                onMouseLeave={() => setHoveredDay(null)}
                onClick={() => setHoveredDay((c) => (c === r.date ? null : r.date))}
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <span
                  className="tabular"
                  style={{
                    fontSize: '0.66rem',
                    color: isHover ? '#e0f2fe' : 'rgba(186,200,228,0.65)',
                    fontWeight: isHover ? 700 : 500,
                  }}
                >
                  {selectedMetric === 'steps'
                    ? `${(val / 1000).toFixed(1)}k`
                    : selectedMetric === 'water'
                      ? `${(val / 1000).toFixed(1)}L`
                      : val}
                </span>
                <div
                  style={{
                    width: '62%',
                    maxWidth: 22,
                    height: `${hPct}%`,
                    borderRadius: 999,
                    background: 'linear-gradient(180deg, #38bdf8 0%, #60a5fa 50%, #818cf8 100%)',
                    boxShadow: isHover ? '0 0 14px rgba(96,165,250,0.8)' : '0 0 8px rgba(96,165,250,0.25)',
                    transition: 'all 0.25s ease',
                  }}
                />
                <span className="muted-text">{getShortDayName(r.date)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weight Trend Line Chart */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 className="section-title">Tren Berat Badan</h2>
          <span className="muted-text tabular">Target: {formatNumberID(state.targets.targetWeightKg, 1)} kg</span>
        </div>

        <svg viewBox={`0 0 ${chartW} ${chartH}`} width="100%" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="weightArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
            </linearGradient>
          </defs>

          <line
            x1={padX}
            y1={targetY}
            x2={chartW - padX}
            y2={targetY}
            stroke="rgba(147, 197, 253, 0.4)"
            strokeDasharray="4 4"
            strokeWidth="1.2"
          />

          {areaPoints && <polygon points={areaPoints} fill="url(#weightArea)" />}
          {polylinePoints && (
            <polyline
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {weightPoints.map((p) => (
            <g key={p.id}>
              <circle cx={p.x} cy={p.y} r="4.5" fill="#0e1630" stroke="#7dd3fc" strokeWidth="2.3" />
              <text x={p.x} y={p.y - 9} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="600">
                {p.weightKg}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* 7-Day Sleep Pattern */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="section-title">Pola Tidur 7 Hari</h2>
          <span className="muted-text">Deep • REM • Ringan</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {recordsAsc.map((r) => {
            const tot = Math.max(1, r.sleep.durationMinutes);
            return (
              <div key={r.date} style={{ display: 'grid', gridTemplateColumns: '36px 1fr 56px', alignItems: 'center', gap: 8 }}>
                <span className="muted-text">{getShortDayName(r.date)}</span>
                <div style={{ display: 'flex', height: 8, borderRadius: 999, overflow: 'hidden', gap: 2, background: 'rgba(255,255,255,0.06)' }}>
                  <div style={{ width: `${(r.sleep.deepMinutes / tot) * 100}%`, background: '#4f46e5' }} />
                  <div style={{ width: `${(r.sleep.remMinutes / tot) * 100}%`, background: '#60a5fa' }} />
                  <div style={{ width: `${(r.sleep.lightMinutes / tot) * 100}%`, background: '#7dd3fc' }} />
                </div>
                <span className="tabular subtle-label" style={{ textAlign: 'right' }}>
                  {formatDurationHM(r.sleep.durationMinutes)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Smart Insight Card */}
      <div
        className="glass-card"
        style={{
          padding: 16,
          background: 'linear-gradient(145deg, rgba(56, 189, 248, 0.12), rgba(99, 102, 241, 0.1))',
          borderColor: 'rgba(147, 197, 253, 0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Sparkles size={16} color="#93c5fd" />
          <span style={{ fontWeight: 700, fontSize: '0.93rem' }}>Ringkasan Mingguan XiteFit</span>
        </div>
        <p className="subtle-label" style={{ margin: 0, lineHeight: 1.55 }}>
          Rata-rata tidurmu <strong>{formatDurationHM(avgSleepMin)}</strong> per malam dengan rata-rata{' '}
          <strong>{formatNumberID(avgSteps)} langkah/hari</strong>.{' '}
          {avgSteps >= state.targets.steps
            ? 'Target langkah harianmu tercapai secara konsisten — pertahankan ritme ini.'
            : `Tambahkan sekitar ${formatNumberID(state.targets.steps - avgSteps)} langkah/hari untuk mencapai target harianmu.`}
        </p>
      </div>
        </>
      )}
    </div>
  );
};
