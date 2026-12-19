import React, { useEffect, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { formatDurationHM, formatNumberID } from '../utils/calculations';

const ROTATE_MS = 4000;

export const HealthTips: React.FC = () => {
  const { state, currentRecord } = useHealth();
  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);

  const remainingSteps = Math.max(0, state.targets.steps - currentRecord.steps);
  const remainingWater = Math.max(0, state.targets.waterMl - currentRecord.waterMl);

  const tips = [
    {
      title: remainingSteps > 0 ? 'Jalan Cepat 15 Menit' : 'Pertahankan Ritme Langkah',
      body:
        remainingSteps > 0
          ? `Tersisa ${formatNumberID(remainingSteps)} langkah lagi hari ini. Jalan santai 15 menit setelah makan membantu menstabilkan gula darah sekaligus menambah ~1.800 langkah.`
          : 'Target langkah harianmu sudah tercapai. Lakukan peregangan ringan 5 menit agar pemulihan otot optimal.',
    },
    {
      title: 'Aturan 3-2-1 Sebelum Tidur',
      body: `Tidur terakhirmu ${formatDurationHM(currentRecord.sleep.durationMinutes)}. Hentikan makan berat 3 jam, kurangi minum 2 jam, dan matikan layar terang 1 jam sebelum tidur.`,
    },
    {
      title: remainingWater > 0 ? 'Hidrasi Bertahap' : 'Hidrasi Harian Terpenuhi',
      body:
        remainingWater > 0
          ? `Masih tersisa ${formatNumberID(remainingWater)} ml dari target air hari ini. Minum 1 gelas sebelum makan membantu hidrasi dan kontrol porsi.`
          : 'Kebutuhan cairanmu hari ini sudah terpenuhi dengan baik. Pertahankan pola minum teratur.',
    },
    {
      title: 'Waktu Terbaik Menimbang Badan',
      body: 'Timbang berat badan di jam yang sama setiap pagi setelah bangun tidur agar grafik perkembangan berat badan lebih akurat dan konsisten.',
    },
  ];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setFading(true);
      window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % tips.length);
        setFading(false);
      }, 260);
    }, ROTATE_MS);
    return () => window.clearInterval(interval);
  }, [tips.length]);

  const activeTip = tips[index % tips.length];

  return (
    <div
      className="glass-card"
      style={{ padding: '15px 17px', overflow: 'hidden', cursor: 'pointer' }}
      onClick={() => {
        setFading(true);
        window.setTimeout(() => {
          setIndex((prev) => (prev + 1) % tips.length);
          setFading(false);
        }, 180);
      }}
      title="Ketuk untuk tips berikutnya"
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Lightbulb size={16} color="#93c5fd" />
          <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f8fafc' }}>Tips & Trik</span>
        </div>
        <span className="muted-text tabular">
          {index + 1}/{tips.length}
        </span>
      </div>

      <div
        style={{
          minHeight: 62,
          opacity: fading ? 0 : 1,
          transform: fading ? 'translateY(3px)' : 'translateY(0)',
          transition: 'opacity 0.28s ease, transform 0.28s ease',
        }}
      >
        <div style={{ fontWeight: 600, fontSize: '0.86rem', color: '#e0f2fe', marginBottom: 4 }}>
          {activeTip.title}
        </div>
        <p className="subtle-label" style={{ margin: 0, lineHeight: 1.5 }}>
          {activeTip.body}
        </p>
      </div>

      {/* 4-second animated loading bar */}
      <div
        style={{
          height: 3,
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.1)',
          marginTop: 12,
          overflow: 'hidden',
        }}
      >
        <div
          key={index}
          style={{
            height: '100%',
            background: 'var(--gradient-brand)',
            animation: `tipProgress ${ROTATE_MS}ms linear forwards`,
          }}
        />
      </div>
    </div>
  );
};
