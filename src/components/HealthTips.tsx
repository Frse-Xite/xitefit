import React, { useState } from 'react';
import { Lightbulb, Footprints, Moon, Scale, Utensils } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { calculateBmi, formatDurationHM, formatNumberID } from '../utils/calculations';

type TipCategory = 'Semua' | 'Aktivitas' | 'Tidur' | 'Berat Badan' | 'Nutrisi';

interface TipItem {
  id: string;
  category: Exclude<TipCategory, 'Semua'>;
  title: string;
  body: string;
}

export const HealthTips: React.FC = () => {
  const { state, currentRecord } = useHealth();
  const [cat, setCat] = useState<TipCategory>('Semua');

  const bmi = calculateBmi(state.profile.weightKg, state.profile.heightCm);
  const remainingSteps = Math.max(0, state.targets.steps - currentRecord.steps);
  const remainingWater = Math.max(0, state.targets.waterMl - currentRecord.waterMl);

  const tips: TipItem[] = [
    {
      id: 't1',
      category: 'Aktivitas',
      title: remainingSteps > 0 ? 'Trik Jalan Santai 15 Menit' : 'Pertahankan Ritme Langkah',
      body:
        remainingSteps > 0
          ? `Kamu tinggal ${formatNumberID(remainingSteps)} langkah menuju target. Jalan cepat 15 menit setelah makan membantu menstabilkan gula darah sekaligus menambah ~1.800 langkah.`
          : 'Target langkah harianmu sudah tercapai. Lakukan peregangan betis & pinggul 5 menit agar pemulihan otot optimal.',
    },
    {
      id: 't2',
      category: 'Tidur',
      title: 'Aturan 3-2-1 Sebelum Tidur',
      body: `Durasi tidur terakhirmu ${formatDurationHM(currentRecord.sleep.durationMinutes)}. Hentikan makan berat 3 jam, kurangi minum 2 jam, dan matikan layar terang 1 jam sebelum tidur untuk meningkatkan fase Deep Sleep.`,
    },
    {
      id: 't3',
      category: 'Berat Badan',
      title: `Strategi BMI ${bmi.bmi} (${bmi.category})`,
      body:
        bmi.category === 'Normal'
          ? 'BMI kamu berada di rentang ideal. Fokus pada asupan protein 1,2–1,6 g/kg berat badan dan latihan kekuatan 2–3x seminggu untuk menjaga massa otot.'
          : 'Timbang berat badan di jam yang sama setiap pagi setelah bangun tidur agar tren berat badan di grafik lebih akurat dan tidak terpengaruh fluktuasi cairan.',
    },
    {
      id: 't4',
      category: 'Nutrisi',
      title: remainingWater > 0 ? 'Jadwal Hidrasi Bertahap' : 'Hidrasi Harian Optimal',
      body:
        remainingWater > 0
          ? `Masih tersisa ${formatNumberID(remainingWater)} ml dari target air hari ini. Minum 1 gelas (250 ml) sebelum setiap makan membantu hidrasi sekaligus mencegah makan berlebihan.`
          : 'Kebutuhan cairanmu sudah terpenuhi hari ini. Pertahankan asupan elektrolit alami dari buah atau air mineral.',
    },
  ];

  const filtered = cat === 'Semua' ? tips : tips.filter((t) => t.category === cat);

  const renderIcon = (c: TipItem['category']) => {
    if (c === 'Aktivitas') return <Footprints size={15} color="#7dd3fc" />;
    if (c === 'Tidur') return <Moon size={15} color="#7dd3fc" />;
    if (c === 'Berat Badan') return <Scale size={15} color="#7dd3fc" />;
    return <Utensils size={15} color="#7dd3fc" />;
  };

  return (
    <div className="glass-card" style={{ padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lightbulb size={18} color="#7dd3fc" />
          <h2 className="section-title">Tips & Trik Kesehatan</h2>
        </div>
        <span className="muted-text">Personal</span>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 8 }}>
        {(['Semua', 'Aktivitas', 'Tidur', 'Berat Badan', 'Nutrisi'] as TipCategory[]).map((c) => {
          const active = cat === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              style={{
                whiteSpace: 'nowrap',
                border: '1px solid',
                borderColor: active ? 'rgba(147, 197, 253, 0.38)' : 'rgba(255,255,255,0.1)',
                background: active ? 'rgba(96, 165, 250, 0.18)' : 'rgba(255,255,255,0.04)',
                color: active ? '#e0f2fe' : 'rgba(203, 213, 225, 0.72)',
                borderRadius: 999,
                padding: '5px 11px',
                fontSize: '0.73rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {c}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map((item) => (
          <div key={item.id} className="glass-subpanel" style={{ padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
              {renderIcon(item.category)}
              <span style={{ fontWeight: 700, fontSize: '0.86rem', color: '#f8fafc' }}>{item.title}</span>
            </div>
            <p className="subtle-label" style={{ margin: 0, lineHeight: 1.5 }}>
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
