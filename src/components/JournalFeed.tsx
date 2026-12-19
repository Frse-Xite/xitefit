import React, { useState } from 'react';
import {
  BookOpen,
  Dumbbell,
  Car,
  Moon,
  Utensils,
  Plus,
  Trash2,
  FileText,
} from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { formatDateLabel, formatDurationHM } from '../utils/calculations';
import { ModalType } from './HealthModals';

type FilterType = 'Semua' | 'Olahraga' | 'Berkendara' | 'Tidur' | 'Nutrisi' | 'Catatan';

interface TimelineItem {
  id: string;
  type: Exclude<FilterType, 'Semua'>;
  time: string;
  title: string;
  subtitle: string;
  metric: string;
  removableNoteId?: string;
}

interface JournalFeedProps {
  onOpenModal: (m: ModalType) => void;
}

export const JournalFeed: React.FC<JournalFeedProps> = ({ onOpenModal }) => {
  const { state, currentRecord, removeJournalNote } = useHealth();
  const [filter, setFilter] = useState<FilterType>('Semua');

  const items: TimelineItem[] = [];

  // Workouts
  currentRecord.workouts.forEach((w) => {
    items.push({
      id: `j_wk_${w.id}`,
      type: 'Olahraga',
      time: w.time,
      title: w.type,
      subtitle: `${w.durationMinutes} menit${w.distanceKm ? ` • ${w.distanceKm} km` : ''}`,
      metric: `${w.caloriesBurned} kcal • +${w.heartPts} Pts`,
    });
  });

  // Driving sessions for selected date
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

  // Sleep
  items.push({
    id: `j_sleep_${currentRecord.date}`,
    type: 'Tidur',
    time: currentRecord.sleep.wakeTime,
    title: 'Sesi Tidur',
    subtitle: `${currentRecord.sleep.bedTime} – ${currentRecord.sleep.wakeTime} • Skor ${currentRecord.sleep.qualityScore}/100`,
    metric: formatDurationHM(currentRecord.sleep.durationMinutes),
  });

  // Meals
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

  // Manual Journal Notes
  state.journalNotes
    .filter((n) => n.date === state.selectedDate)
    .forEach((n) => {
      items.push({
        id: `j_note_${n.id}`,
        type: 'Catatan',
        time: n.time,
        title: n.title,
        subtitle: n.detail,
        metric: n.category,
        removableNoteId: n.id,
      });
    });

  // Sort newest time first
  items.sort((a, b) => b.time.localeCompare(a.time));

  const visible = filter === 'Semua' ? items : items.filter((i) => i.type === filter);

  const renderIcon = (t: TimelineItem['type']) => {
    if (t === 'Olahraga') return <Dumbbell size={16} color="#93c5fd" />;
    if (t === 'Berkendara') return <Car size={16} color="#93c5fd" />;
    if (t === 'Tidur') return <Moon size={16} color="#93c5fd" />;
    if (t === 'Nutrisi') return <Utensils size={16} color="#93c5fd" />;
    return <FileText size={16} color="#93c5fd" />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={18} color="#93c5fd" />
          <div>
            <h2 className="section-title">Jurnal {formatDateLabel(state.selectedDate)}</h2>
            <div className="muted-text">{items.length} aktivitas tercatat</div>
          </div>
        </div>
        <button
          type="button"
          className="glass-pill"
          onClick={() => onOpenModal('journal')}
          style={{ fontSize: '0.75rem', padding: '6px 12px' }}
        >
          <Plus size={13} /> Catat Jurnal
        </button>
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {(['Semua', 'Olahraga', 'Berkendara', 'Tidur', 'Nutrisi', 'Catatan'] as FilterType[]).map((f) => {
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                  <span className="glass-badge tabular">{item.metric}</span>
                  {item.removableNoteId && (
                    <button
                      type="button"
                      onClick={() => removeJournalNote(item.removableNoteId!)}
                      aria-label="Hapus catatan"
                      style={{ background: 'transparent', border: 'none', color: 'rgba(203,213,225,0.55)', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
