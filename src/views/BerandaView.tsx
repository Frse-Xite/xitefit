import React from 'react';
import {
  Flame,
  MapPin,
  HeartPulse,
  Timer,
  Moon,
  Droplets,
  Scale,
  Utensils,
  Dumbbell,
  Wind,
  Plus,
  Activity,
} from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { StepRing } from '../components/StepRing';
import { HourlyActivityChart } from '../components/HourlyActivityChart';
import { HealthTips } from '../components/HealthTips';
import { WearableAndDrivingBar } from '../components/WearableAndDrivingBar';
import { CycleCard } from '../components/CycleCard';
import { ModalType } from '../components/HealthModals';
import { calculateBmi, formatDurationHM, formatNumberID } from '../utils/calculations';

interface BerandaViewProps {
  onOpenModal: (modal: ModalType) => void;
  onGoStatistik: () => void;
}

export const BerandaView: React.FC<BerandaViewProps> = ({ onOpenModal, onGoStatistik }) => {
  const { state, currentRecord, addWater } = useHealth();
  const { targets, profile } = state;

  const bmi = calculateBmi(profile.weightKg, profile.heightCm);
  const waterPct = Math.min(100, Math.round((currentRecord.waterMl / Math.max(1, targets.waterMl)) * 100));

  const totalMealCal = currentRecord.meals.reduce((s, m) => s + m.calories, 0);
  const totalCarbs = currentRecord.meals.reduce((s, m) => s + m.carbsG, 0);
  const totalProtein = currentRecord.meals.reduce((s, m) => s + m.proteinG, 0);
  const totalFat = currentRecord.meals.reduce((s, m) => s + m.fatG, 0);
  const mealPct = Math.min(100, Math.round((totalMealCal / Math.max(1, targets.intakeCalories)) * 100));

  const sleep = currentRecord.sleep;
  const sleepTotal = Math.max(1, sleep.durationMinutes);

  return (
    <div>
      {/* Hero Step Ring */}
      <StepRing
        steps={currentRecord.steps}
        targetSteps={targets.steps}
        onOpenStepModal={() => onOpenModal('steps')}
      />

      {/* 2x2 Primary Activity Grid (Mockup-matched subtle icons, crisp white typography) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div
          className="glass-card glass-card-interactive"
          onClick={() => onOpenModal('workout')}
          style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '13px' }}
        >
          <Flame
            size={28}
            strokeWidth={1.9}
            style={{
              color: 'var(--icon-calorie)',
              flexShrink: 0,
              filter: 'drop-shadow(0 0 8px rgba(242, 139, 155, 0.45))',
            }}
          />
          <div>
            <div className="tabular" style={{ fontSize: '1.38rem', fontWeight: 700, lineHeight: 1.15 }}>
              {formatNumberID(currentRecord.activeCalories)}
            </div>
            <div className="subtle-label">Kalori</div>
          </div>
        </div>

        <div
          className="glass-card glass-card-interactive"
          onClick={() => onOpenModal('steps')}
          style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '13px' }}
        >
          <MapPin
            size={28}
            strokeWidth={1.9}
            style={{
              color: 'var(--icon-distance)',
              flexShrink: 0,
              filter: 'drop-shadow(0 0 8px rgba(110, 231, 183, 0.45))',
            }}
          />
          <div>
            <div className="tabular" style={{ fontSize: '1.38rem', fontWeight: 700, lineHeight: 1.15 }}>
              {formatNumberID(currentRecord.distanceKm, 2)}{' '}
              <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'rgba(226,232,240,0.78)' }}>km</span>
            </div>
            <div className="subtle-label">Jarak</div>
          </div>
        </div>

        <div
          className="glass-card glass-card-interactive"
          onClick={() => onOpenModal('vitals')}
          style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '13px' }}
        >
          <HeartPulse
            size={28}
            strokeWidth={1.9}
            style={{
              color: 'var(--icon-heart)',
              flexShrink: 0,
              filter: 'drop-shadow(0 0 8px rgba(94, 234, 212, 0.45))',
            }}
          />
          <div>
            <div className="tabular" style={{ fontSize: '1.38rem', fontWeight: 700, lineHeight: 1.15 }}>
              {formatNumberID(currentRecord.heartPts)}
            </div>
            <div className="subtle-label">Heart Pts</div>
          </div>
        </div>

        <div
          className="glass-card glass-card-interactive"
          onClick={() => onOpenModal('workout')}
          style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '13px' }}
        >
          <Timer
            size={28}
            strokeWidth={1.9}
            style={{
              color: 'var(--icon-time)',
              flexShrink: 0,
              filter: 'drop-shadow(0 0 8px rgba(183, 148, 246, 0.45))',
            }}
          />
          <div>
            <div className="tabular" style={{ fontSize: '1.38rem', fontWeight: 700, lineHeight: 1.15 }}>
              {formatNumberID(currentRecord.moveMinutes)}{' '}
              <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'rgba(226,232,240,0.78)' }}>min</span>
            </div>
            <div className="subtle-label">Move Time</div>
          </div>
        </div>
      </div>

      {/* Aktivitas Hari Ini Chart */}
      <HourlyActivityChart data={currentRecord.hourlyActivity} onSeeMore={onGoStatistik} />

      {/* Wearable & Mode Berkendara Auto-Detect */}
      <WearableAndDrivingBar onOpenModal={onOpenModal} />

      {/* Ringkasan Kesehatan */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          margin: '18px 2px 10px',
        }}
      >
        <h2 className="section-title">Ringkasan Kesehatan</h2>
        <span className="muted-text">Ketuk kartu untuk catat</span>
      </div>

      {/* Aktivitas Tidur */}
      <div
        className="glass-card glass-card-interactive"
        onClick={() => onOpenModal('sleep')}
        style={{ padding: '16px 18px', marginBottom: '12px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Moon size={19} color="#93c5fd" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Aktivitas Tidur</div>
              <div className="muted-text tabular">
                {sleep.bedTime} – {sleep.wakeTime}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="tabular" style={{ fontSize: '1.18rem', fontWeight: 700, color: '#f8fafc' }}>
              {formatDurationHM(sleep.durationMinutes)}
            </div>
            <div className="muted-text tabular">Skor {sleep.qualityScore}/100</div>
          </div>
        </div>

        {/* Cohesive monochrome-blue Sleep Stages Bar */}
        <div
          style={{
            display: 'flex',
            height: 7,
            borderRadius: 999,
            overflow: 'hidden',
            gap: 2,
            marginBottom: 8,
          }}
        >
          <div style={{ width: `${(sleep.deepMinutes / sleepTotal) * 100}%`, background: '#4f46e5' }} />
          <div style={{ width: `${(sleep.remMinutes / sleepTotal) * 100}%`, background: '#60a5fa' }} />
          <div style={{ width: `${(sleep.lightMinutes / sleepTotal) * 100}%`, background: '#7dd3fc' }} />
          <div style={{ width: `${(sleep.awakeMinutes / sleepTotal) * 100}%`, background: 'rgba(255,255,255,0.22)' }} />
        </div>
        <div className="muted-text tabular" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
          <span>Deep {formatDurationHM(sleep.deepMinutes)}</span>
          <span>REM {formatDurationHM(sleep.remMinutes)}</span>
          <span>Ringan {formatDurationHM(sleep.lightMinutes)}</span>
        </div>
      </div>

      {/* Berat & Tinggi Badan + Hidrasi */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <div
          className="glass-card glass-card-interactive"
          onClick={() => onOpenModal('body')}
          style={{ padding: '15px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <Scale size={18} color="#93c5fd" />
            <span className="glass-badge">BMI {bmi.bmi}</span>
          </div>
          <div className="tabular" style={{ fontSize: '1.28rem', fontWeight: 700 }}>
            {formatNumberID(profile.weightKg, 1)}{' '}
            <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'rgba(226,232,240,0.72)' }}>kg</span>
          </div>
          <div className="subtle-label tabular" style={{ marginTop: 2 }}>
            Tinggi {profile.heightCm} cm
          </div>
          <div className="muted-text" style={{ marginTop: 6 }}>
            Kategori: <strong style={{ color: '#e2e8f0' }}>{bmi.category}</strong>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '15px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <Droplets size={18} color="#93c5fd" />
              <span className="muted-text tabular">{waterPct}%</span>
            </div>
            <div className="tabular" style={{ fontSize: '1.24rem', fontWeight: 700 }}>
              {formatNumberID(currentRecord.waterMl)}{' '}
              <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'rgba(226,232,240,0.72)' }}>ml</span>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.1)',
                marginTop: 7,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${waterPct}%`,
                  height: '100%',
                  background: 'var(--gradient-brand)',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            <button
              type="button"
              onClick={() => addWater(250)}
              style={{
                flex: 1,
                border: '1px solid rgba(147,197,253,0.28)',
                background: 'rgba(96,165,250,0.14)',
                color: '#e0f2fe',
                borderRadius: 10,
                padding: '5px 0',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              +250ml
            </button>
            <button
              type="button"
              onClick={() => addWater(500)}
              style={{
                flex: 1,
                border: '1px solid rgba(147,197,253,0.28)',
                background: 'rgba(96,165,250,0.14)',
                color: '#e0f2fe',
                borderRadius: 10,
                padding: '5px 0',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              +500ml
            </button>
          </div>
        </div>
      </div>

      {/* Nutrisi & Makro */}
      <div
        className="glass-card glass-card-interactive"
        onClick={() => onOpenModal('nutrition')}
        style={{ padding: '16px 18px', marginBottom: '12px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Utensils size={18} color="#93c5fd" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Nutrisi & Kalori</div>
              <div className="muted-text">{currentRecord.meals.length} makanan dicatat</div>
            </div>
          </div>
          <div className="tabular" style={{ textAlign: 'right' }}>
            <span style={{ fontWeight: 700, fontSize: '1.08rem', color: '#f8fafc' }}>
              {formatNumberID(totalMealCal)}
            </span>
            <span className="muted-text"> / {formatNumberID(targets.intakeCalories)} kcal</span>
          </div>
        </div>
        <div
          style={{
            height: 6,
            borderRadius: 999,
            background: 'rgba(255,255,255,0.1)',
            overflow: 'hidden',
            marginBottom: 10,
          }}
        >
          <div
            style={{
              width: `${mealPct}%`,
              height: '100%',
              background: 'var(--gradient-brand)',
              transition: 'width 0.35s ease',
            }}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
          <div className="glass-subpanel" style={{ padding: '7px 4px' }}>
            <div className="muted-text">Karbo</div>
            <div className="tabular" style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f8fafc' }}>
              {totalCarbs}g
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '7px 4px' }}>
            <div className="muted-text">Protein</div>
            <div className="tabular" style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f8fafc' }}>
              {totalProtein}g
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '7px 4px' }}>
            <div className="muted-text">Lemak</div>
            <div className="tabular" style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f8fafc' }}>
              {totalFat}g
            </div>
          </div>
        </div>
      </div>

      {/* Tanda Vital & Stres */}
      <div
        className="glass-card glass-card-interactive"
        onClick={() => onOpenModal('vitals')}
        style={{ padding: '16px 18px', marginBottom: '12px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={18} color="#93c5fd" />
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Tanda Vital & Stres</div>
          </div>
          <span className="glass-badge">{currentRecord.vitals.mood}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, textAlign: 'center' }}>
          <div className="glass-subpanel" style={{ padding: '8px 4px' }}>
            <div className="muted-text">BPM</div>
            <div className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {currentRecord.vitals.restingHr}
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '8px 4px' }}>
            <div className="muted-text">SpO2</div>
            <div className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {currentRecord.vitals.spo2}%
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '8px 4px' }}>
            <div className="muted-text">Tensi</div>
            <div className="tabular" style={{ fontWeight: 700, fontSize: '0.84rem', color: '#f8fafc' }}>
              {currentRecord.vitals.systolic}/{currentRecord.vitals.diastolic}
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '8px 4px' }}>
            <div className="muted-text">Stres</div>
            <div className="tabular" style={{ fontWeight: 700, color: '#f8fafc' }}>
              {currentRecord.vitals.stressLevel}
            </div>
          </div>
        </div>
      </div>

      {/* Pelacak Siklus Lengkap */}
      <CycleCard onOpenModal={onOpenModal} />

      {/* Quick Action Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: '16px' }}>
        <button type="button" className="glass-btn" onClick={() => onOpenModal('workout')} style={{ width: '100%' }}>
          <Dumbbell size={16} /> <Plus size={14} /> Olahraga
        </button>
        <button
          type="button"
          className="glass-btn glass-btn-secondary"
          onClick={() => onOpenModal('breathing')}
          style={{ width: '100%' }}
        >
          <Wind size={16} color="#93c5fd" /> Napas 4-7-8
        </button>
      </div>

      {/* Tips & Trik Kesehatan */}
      <HealthTips />
    </div>
  );
};
