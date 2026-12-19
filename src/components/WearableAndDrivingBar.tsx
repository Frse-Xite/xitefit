import React from 'react';
import { Watch, Car, Battery, HeartPulse, Radio } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { ModalType } from './HealthModals';

interface Props {
  onOpenModal: (m: ModalType) => void;
}

export const WearableAndDrivingBar: React.FC<Props> = ({ onOpenModal }) => {
  const { state, toggleDrivingModeManual } = useHealth();
  const { wearable, driving } = state;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
      {/* Active Driving Mode Banner */}
      {driving.isDriving && (
        <div
          className="glass-card"
          style={{
            padding: '12px 15px',
            borderColor: 'rgba(147, 197, 253, 0.42)',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(99, 102, 241, 0.16))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Car size={20} color="#7dd3fc" />
            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                Mode Berkendara Aktif • <span className="tabular">{driving.currentSpeedKmh} km/j</span>
              </div>
              <div className="muted-text">Langkah dijeda otomatis agar hasil akurat</div>
            </div>
          </div>
          <button
            type="button"
            className="glass-pill"
            onClick={toggleDrivingModeManual}
            style={{ padding: '5px 11px', fontSize: '0.72rem' }}
          >
            Selesai
          </button>
        </div>
      )}

      {/* 2-Column Compact Status Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {/* Wearable Card */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => onOpenModal('wearable')}
          style={{ padding: '12px 14px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Watch size={17} color="#93c5fd" />
            <span className="muted-text tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {wearable.connected ? (
                <>
                  <Battery size={12} /> {wearable.batteryPercent}%
                </>
              ) : (
                'Off'
              )}
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {wearable.connected ? wearable.deviceName : 'Wearable'}
          </div>
          <div className="muted-text tabular" style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
            {wearable.connected ? (
              <>
                <HeartPulse size={12} color="#7dd3fc" /> {wearable.liveHr} bpm live
              </>
            ) : (
              'Ketuk hubungkan'
            )}
          </div>
        </div>

        {/* Driving Mode Card */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => onOpenModal('driving')}
          style={{ padding: '12px 14px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Car size={17} color="#93c5fd" />
            <span className="muted-text" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Radio size={11} color={driving.autoDetectEnabled ? '#7dd3fc' : '#64748b'} />
              {driving.autoDetectEnabled ? 'Auto' : 'Manual'}
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>Mode Berkendara</div>
          <div className="muted-text tabular" style={{ marginTop: 2 }}>
            {driving.isDriving ? `Aktif • ${driving.currentSpeedKmh} km/j` : 'Siaga (>20 km/j)'}
          </div>
        </div>
      </div>
    </div>
  );
};
