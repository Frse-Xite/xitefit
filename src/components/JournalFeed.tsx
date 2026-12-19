import React, { useState } from 'react';
import { BookOpen, Dumbbell, Car, Moon, Utensils, Footprints } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { formatDateLabel, formatDurationHM, formatNumberID } from '../utils/calculations';

type FilterType = 'Semua' | 'Langkah' | 'Olahraga' | 'Berkendara' | 'Tidur' | 'Nutrisi';

interface TimelineItem {
  id: string;
  type: Exclude<FilterType, 'Semua'>;
  time: string;
  title: string;
  subtitle: string;
  metric: string;
}

/**
 * Automatically groups contiguous active hours from hourlyActivity into walking journal sessions
 * (e.g. 07:00 - 09:00 Jalan Pagi, 13:00 - 16:00 Jalan Siang) with zero manual input needed.
 */
function buildAutoStepSessions(hourly: number[], totalSteps: number, dateKey: string): TimelineItem[] {
  const totalWeight = hourly.reduce((sum, v) => sum + (v > 10 ? v : 0), 0);
  if (totalWeight <= 0 || totalSteps <= 0) return [];

  const sessions: { startH: number; endH: number; weight: number }[] = [];
  let current: { startH: number; endH: number; weight: number } | null = null;

  hourly.forEach((val, hr) => {
    if (val >= 14) {
      if (!current) {
        current = { startH: hr, endH: hr + 1, weight: val };
      } else if (hr - current.startH >= 3) {
        // Split long spans into natural 3-hour blocks (Pagi / Siang / Sore)
        sessions.push(current);
        current = { startH: hr, endH: hr + 1, weight: val };
      } else {
        current.endH = hr + 1;
        current.weight += val;
      }
    } else if (current) {
      sessions.push(current);
      current = null;
    }
  });
  if (current) sessions.push(current);

  return sessions.map((s, idx) => {
    const estSteps = Math.max(180, Math.round((s.weight / totalWeight) * totalSteps));
    const startStr = `${String(s.startH).padStart(2, '0')}:00`;
    const endStr = `${String(Math.min(23, s.endH)).padStart(2, '0')}:00`;
    const label =
      s.startH < 11 ? 'Jalan Pagi (Otomatis)' : s.startH < 15 ? 'Jalan Siang (Otomatis)' : s.startH < 19 ? 'Jalan Sore (Otomatis)' : 'Jalan Malam (Otomatis)';

    return {
      id: `auto_step_${dateKey}_${idx}`,
      type: 'Langkah',
      time: startStr,
      title: label,
      subtitle: `${startStr} – ${endStr} • Tercatat otomatis dari aktivitas langkah`,
      metric: `${formatNumberID(estSteps)} langkah`,
    };
  });
}

export const JournalFeed: React.FC = () => {
  const { state, currentRecord } = useHealth();
  const [filter, setFilter] = useState<FilterType>('Semua');

  const items: TimelineItem[] = [];

  // 1. Automatic walking / step sessions derived from hourly activity
  items.push(...buildAutoStepSessions(currentRecord.hourlyActivity, currentRecord.steps, currentRecord.date));

  // 2. Workouts
  currentRecord.workouts.forEach((w) => {
    items.push({
      id: `j_wk_${w.id}`,
      type: 'Olahraga',
      time: w.time,
      title: w.type,
      subtitle: `${w.durationMinutes} menit${w.distanceKm ? ` • ${w.distanceKm} km` : ''}`,
      metric: `${w.caloriesBurned} kcal`,
    });
  });

  // 3. Driving sessions
  state.driving.sessions
    .filter((s) => s.date === state.selectedDate)
    .forEach((d) => {
      items.push({
        id: `j_drv_${d.id}`,
        type: 'Berkendara',
        time: d.startTime,
        title: d.autoDetected ? 'Berkendara (Deteksi Otomatis)' : 'Perjalanan Berkendara',
        subtitle: `${d.startTime}–${d.endTime} • ${d.durationMinutes} menit`,
        metric: `${d.distanceKm} km • ${d.avgSpeedKmh} km/j`,
      });
    });

  // 4. Sleep
  items.push({
    id: `j_sleep_${currentRecord.date}`,
    type: 'Tidur',
    time: currentRecord.sleep.wakeTime,
    title: 'Sesi Tidur',
    subtitle: `${currentRecord.sleep.bedTime} – ${currentRecord.sleep.wakeTime} • Skor ${currentRecord.sleep.qualityScore}/100`,
    metric: formatDurationHM(currentRecord.sleep.durationMinutes),
  });

  // 5. Meals
  currentRecord.meals.forEach((m) => {
    items.push({
      id: `j_meal_${m.id}`,
      type: 'Nutrisi',
      time: m.time,
      title: `${m.category}: ${m.name}`,
      subtitle: `Karbo ${m.carbsG}g • Protein ${m.proteinG}g • Lemak ${m.fatG}g`,
      metric: `${m.calories} kcal`,
    });
  });

  items.sort((a, b) => b.time.localeCompare(a.time));

  const visible = filter === 'Semua' ? items : items.filter((i) => i.type === filter);

  const renderIcon = (t: TimelineItem['type']) => {
    if (t === 'Langkah') return <Footprints size={16} color="#93c5fd" />;
    if (t === 'Olahraga') return <Dumbbell size={16} color="#93c5fd" />;
    if (t === 'Berkendara') return <Car size={16} color="#93c5fd" />;
    if (t === 'Tidur') return <Moon size={16} color="#93c5fd" />;
    return <Utensils size={16} color="#93c5fd" />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={18} color="#93c5fd" />
          <div>
            <h2 className="section-title">Jurnal {formatDateLabel(state.selectedDate)}</h2>
            <div className="muted-text">{items.length} aktivitas tercatat otomatis</div>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingBottom: 2 }}>
        {(['Semua', 'Langkah', 'Olahraga', 'Berkendara', 'Tidur', 'Nutrisi'] as FilterType[]).map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              style={{
                whiteSpace: 'nowrap',
                border: '1px solid',
                borderColor: active ? 'rgba(147,197,253,0.4)' : 'rgba(255,255,255,0.1)',
                background: active ? 'rgba(96,165,250,0.18)' : 'rgba(255,255,255,0.04)',
                color: active ? '#e0f2fe' : 'rgba(203,213,225,0.72)',
                borderRadius: 999,
                padding: '5px 11px',
                fontSize: '0.73rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Timeline Cards */}
      {visible.length === 0 ? (
        <div className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
          <div className="subtle-label">Belum ada catatan untuk kategori {filter}.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map((item) => (
            <div
              key={item.id}
              className="glass-card"
              style={{
                padding: '13px 15px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                {renderIcon(item.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f8fafc' }}>{item.title}</span>
                  <span className="muted-text tabular">{item.time}</span>
                </div>
                <div className="subtle-label" style={{ marginTop: 3, lineHeight: 1.45 }}>
                  {item.subtitle}
                </div>
                <div style={{ marginTop: 6 }}>
                  <span className="glass-badge tabular">{item.metric}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
