import React from 'react';
import {
  Check,
  Flame,
  Award,
  Sliders,
  Droplets,
  Footprints,
  Activity,
  Moon,
  Utensils,
  HeartPulse,
} from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { HabitItem } from '../types/health';
import { formatNumberID } from '../utils/calculations';

export const TargetView: React.FC = () => {
  const { state, currentRecord, toggleHabit, updateTargets } = useHealth();
  const { targets, habits } = state;

  const completedCount = currentRecord.completedHabits.length;

  const renderHabitIcon = (name: HabitItem['iconName']) => {
    if (name === 'droplets') return <Droplets size={17} color="#93c5fd" />;
    if (name === 'footprints') return <Footprints size={17} color="#93c5fd" />;
    if (name === 'activity') return <Activity size={17} color="#93c5fd" />;
    if (name === 'moon') return <Moon size={17} color="#93c5fd" />;
    return <Utensils size={17} color="#93c5fd" />;
  };

  const badges = [
    {
      id: 'b1',
      title: 'Pejalan Aktif',
      desc: 'Capai ≥ 7.500 langkah',
      unlocked: currentRecord.steps >= 7500,
      Icon: Footprints,
    },
    {
      id: 'b2',
      title: 'Hidrasi Optimal',
      desc: 'Minum ≥ 2.000 ml air',
      unlocked: currentRecord.waterMl >= 2000,
      Icon: Droplets,
    },
    {
      id: 'b3',
      title: 'Tidur Berkualitas',
      desc: 'Skor tidur ≥ 85%',
      unlocked: currentRecord.sleep.qualityScore >= 85,
      Icon: Moon,
    },
    {
      id: 'b4',
      title: 'Jantung Sehat',
      desc: 'Kumpulkan ≥ 20 Heart Pts',
      unlocked: currentRecord.heartPts >= 20,
      Icon: HeartPulse,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>Target & Kebiasaan</h1>
        <p className="subtle-label" style={{ margin: '4px 0 0' }}>
          Sesuaikan target harian dan bangun konsistensi hidup sehat
        </p>
      </div>

      {/* Daily Targets Sliders */}
      <div className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 15 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sliders size={17} color="#93c5fd" />
          <h2 className="section-title">Target Harian</h2>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="subtle-label">Target Langkah</span>
            <span className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {formatNumberID(targets.steps)} langkah
            </span>
          </div>
          <input
            type="range"
            min={3000}
            max={20000}
            step={500}
            value={targets.steps}
            onChange={(e) => updateTargets({ steps: Number(e.target.value) })}
            className="glass-range"
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="subtle-label">Target Air Minum</span>
            <span className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {formatNumberID(targets.waterMl)} ml
            </span>
          </div>
          <input
            type="range"
            min={1500}
            max={4000}
            step={100}
            value={targets.waterMl}
            onChange={(e) => updateTargets({ waterMl: Number(e.target.value) })}
            className="glass-range"
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="subtle-label">Target Durasi Tidur</span>
            <span className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {targets.sleepHours} jam
            </span>
          </div>
          <input
            type="range"
            min={6}
            max={10}
            step={0.5}
            value={targets.sleepHours}
            onChange={(e) => updateTargets({ sleepHours: Number(e.target.value) })}
            className="glass-range"
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="subtle-label">Target Asupan Kalori</span>
            <span className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {formatNumberID(targets.intakeCalories)} kcal
            </span>
          </div>
          <input
            type="range"
            min={1200}
            max={3500}
            step={50}
            value={targets.intakeCalories}
            onChange={(e) => updateTargets({ intakeCalories: Number(e.target.value) })}
            className="glass-range"
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="subtle-label">Target Berat Badan</span>
            <span className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {formatNumberID(targets.targetWeightKg, 1)} kg
            </span>
          </div>
          <input
            type="range"
            min={40}
            max={120}
            step={0.5}
            value={targets.targetWeightKg}
            onChange={(e) => updateTargets({ targetWeightKg: Number(e.target.value) })}
            className="glass-range"
          />
        </label>
      </div>

      {/* Daily Healthy Habits */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="section-title">Kebiasaan Sehat Hari Ini</h2>
          <span className="glass-badge tabular">
            {completedCount}/{habits.length} selesai
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {habits.map((h) => {
            const done = currentRecord.completedHabits.includes(h.id);
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => toggleHabit(h.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 16,
                  border: '1px solid',
                  borderColor: done ? 'rgba(147, 197, 253, 0.36)' : 'rgba(255, 255, 255, 0.09)',
                  background: done ? 'rgba(96, 165, 250, 0.14)' : 'rgba(255, 255, 255, 0.035)',
                  color: '#f8fafc',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      background: 'rgba(255,255,255,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {renderHabitIcon(h.iconName)}
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        textDecoration: done ? 'line-through' : 'none',
                        opacity: done ? 0.72 : 1,
                      }}
                    >
                      {h.title}
                    </div>
                    <div className="muted-text">{h.targetText}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    className="tabular"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      fontSize: '0.72rem',
                      color: '#93c5fd',
                    }}
                  >
                    <Flame size={13} /> {h.streak}
                  </span>
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: done ? '#60a5fa' : 'rgba(255,255,255,0.07)',
                      color: done ? '#071126' : 'transparent',
                      border: done ? 'none' : '1px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Achievements / Badges */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Award size={17} color="#93c5fd" />
          <h2 className="section-title">Lencana Pencapaian</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {badges.map(({ id, title, desc, unlocked, Icon }) => (
            <div
              key={id}
              style={{
                padding: 13,
                borderRadius: 16,
                background: unlocked ? 'rgba(96, 165, 250, 0.14)' : 'rgba(255, 255, 255, 0.03)',
                border: '1px solid',
                borderColor: unlocked ? 'rgba(147, 197, 253, 0.34)' : 'rgba(255, 255, 255, 0.08)',
                opacity: unlocked ? 1 : 0.52,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 8,
                }}
              >
                <Icon size={17} color={unlocked ? '#7dd3fc' : '#94a3b8'} />
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{title}</div>
              <div className="muted-text" style={{ marginTop: 2 }}>
                {desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
