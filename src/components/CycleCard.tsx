import React from 'react';
import { CalendarHeart } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { ModalType } from './HealthModals';

interface Props {
  onOpenModal: (m: ModalType) => void;
}

export function computeCycleInfo(lastPeriodStart: string, cycleLengthDays: number, periodLengthDays: number) {
  const [y, m, d] = lastPeriodStart.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.max(0, Math.floor((today.getTime() - start.getTime()) / 86400000));
  const cycleDay = (diffDays % Math.max(21, cycleLengthDays)) + 1;
  const daysUntilNext = Math.max(1, cycleLengthDays - cycleDay + 1);
  const ovulationDay = Math.max(10, cycleLengthDays - 14);

  let phase = 'Fase Folikuler';
  if (cycleDay <= periodLengthDays) {
    phase = 'Fase Menstruasi';
  } else if (cycleDay >= ovulationDay - 3 && cycleDay <= ovulationDay + 1) {
    phase = 'Masa Subur & Ovulasi';
  } else if (cycleDay > ovulationDay + 1) {
    phase = 'Fase Luteal';
  }

  return { cycleDay, daysUntilNext, ovulationDay, phase };
}

export const CycleCard: React.FC<Props> = ({ onOpenModal }) => {
  const { state } = useHealth();
  const { cycle } = state;

  if (!cycle.enabled) return null;

  const info = computeCycleInfo(cycle.lastPeriodStart, cycle.cycleLengthDays, cycle.periodLengthDays);
  const progressPct = Math.min(100, Math.round((info.cycleDay / Math.max(21, cycle.cycleLengthDays)) * 100));

  return (
    <div
      className="glass-card glass-card-interactive"
      onClick={() => onOpenModal('cycle')}
      style={{ padding: '16px 18px', marginBottom: '12px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CalendarHeart size={18} color="#93c5fd" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Pelacak Siklus Lengkap</div>
            <div className="muted-text">{info.phase}</div>
          </div>
        </div>
        <span className="glass-badge tabular">
          Hari {info.cycleDay}/{cycle.cycleLengthDays}
        </span>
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
            width: `${progressPct}%`,
            height: '100%',
            background: 'var(--gradient-brand)',
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div className="glass-subpanel" style={{ padding: '8px 10px' }}>
          <div className="muted-text">Siklus Berikutnya</div>
          <div className="tabular" style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>
            {info.daysUntilNext} hari lagi
          </div>
        </div>
        <div className="glass-subpanel" style={{ padding: '8px 10px' }}>
          <div className="muted-text">Gejala & Kondisi</div>
          <div style={{ fontWeight: 600, fontSize: '0.82rem', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {cycle.symptoms.length > 0 ? cycle.symptoms.join(', ') : 'Tidak ada gejala'}
          </div>
        </div>
      </div>
    </div>
  );
};
