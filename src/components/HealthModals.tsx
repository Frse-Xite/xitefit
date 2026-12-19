import React, { useEffect, useState } from 'react';
import {
  X,
  Plus,
  Play,
  Pause,
  CheckCircle2,
  Trash2,
  Wind,
  Footprints,
  Moon,
  Scale,
  Utensils,
  Dumbbell,
  HeartPulse,
  Watch,
  Car,
  CalendarHeart,
  BookOpen,
  Bluetooth,
  RefreshCw,
  Radio,
} from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { CycleTrackingState, JournalNote, MealEntry, WorkoutEntry } from '../types/health';
import { calculateBmi, formatDurationHM, formatNumberID } from '../utils/calculations';

export type ModalType =
  | null
  | 'steps'
  | 'sleep'
  | 'body'
  | 'nutrition'
  | 'workout'
  | 'vitals'
  | 'breathing'
  | 'wearable'
  | 'driving'
  | 'cycle'
  | 'journal';

interface HealthModalProps {
  modal: ModalType;
  onClose: () => void;
}

const PRESET_MEALS: Omit<MealEntry, 'id' | 'time'>[] = [
  { name: 'Nasi Merah & Ayam Bakar', category: 'Makan Siang', calories: 540, carbsG: 60, proteinG: 40, fatG: 14 },
  { name: 'Oatmeal Pisang & Chia', category: 'Sarapan', calories: 330, carbsG: 54, proteinG: 11, fatG: 7 },
  { name: 'Telur Rebus (2 butir)', category: 'Sarapan', calories: 155, carbsG: 1, proteinG: 13, fatG: 11 },
  { name: 'Gado-Gado Tahu Tempe', category: 'Makan Siang', calories: 480, carbsG: 46, proteinG: 24, fatG: 22 },
  { name: 'Dada Ayam Panggang & Brokoli', category: 'Makan Malam', calories: 390, carbsG: 18, proteinG: 48, fatG: 12 },
  { name: 'Smoothie Alpukat Susu Rendah Lemak', category: 'Camilan', calories: 260, carbsG: 26, proteinG: 8, fatG: 15 },
];

const WORKOUT_CAL_PER_MIN: Record<WorkoutEntry['type'], number> = {
  Lari: 10.5,
  'Jalan Cepat': 5.2,
  Bersepeda: 8.4,
  Renang: 9.5,
  HIIT: 11.5,
  Yoga: 3.6,
  'Angkat Beban': 6.4,
};

export const HealthModals: React.FC<HealthModalProps> = ({ modal, onClose }) => {
  const {
    state,
    currentRecord,
    addSteps,
    updateSleep,
    logBodyMeasurement,
    addMeal,
    removeMeal,
    addWorkout,
    removeWorkout,
    updateVitals,
    connectBluetoothWearable,
    connectSimulatedWearable,
    disconnectWearable,
    syncWearableNow,
    setDrivingAutoDetect,
    toggleDrivingModeManual,
    simulateDrivingSpeed,
    startGpsDrivingSensor,
    updateCycle,
    addJournalNote,
  } = useHealth();

  // Cycle modal state
  const [cycleStart, setCycleStart] = useState(state.cycle.lastPeriodStart);
  const [cycleLen, setCycleLen] = useState(String(state.cycle.cycleLengthDays));
  const [periodLen, setPeriodLen] = useState(String(state.cycle.periodLengthDays));
  const [cycleFlow, setCycleFlow] = useState<CycleTrackingState['flowLevel']>(state.cycle.flowLevel);
  const [cycleSymptoms, setCycleSymptoms] = useState<string[]>(state.cycle.symptoms);
  const [cycleNote, setCycleNote] = useState(state.cycle.note);

  // Journal modal state
  const [journalTitle, setJournalTitle] = useState('');
  const [journalCat, setJournalCat] = useState<JournalNote['category']>('Catatan');
  const [journalDetail, setJournalDetail] = useState('');

  const [customSteps, setCustomSteps] = useState('1000');
  const [liveWalking, setLiveWalking] = useState(false);

  const [bedTime, setBedTime] = useState(currentRecord.sleep.bedTime);
  const [wakeTime, setWakeTime] = useState(currentRecord.sleep.wakeTime);
  const [sleepQuality, setSleepQuality] = useState(currentRecord.sleep.qualityScore);
  const [sleepNote, setSleepNote] = useState(currentRecord.sleep.note ?? '');

  const [weightInput, setWeightInput] = useState(String(state.profile.weightKg));
  const [heightInput, setHeightInput] = useState(String(state.profile.heightCm));
  const [waistInput, setWaistInput] = useState(String(state.profile.waistCm));
  const [bodyNote, setBodyNote] = useState('');

  const [mealName, setMealName] = useState('');
  const [mealCat, setMealCat] = useState<MealEntry['category']>('Makan Siang');
  const [mealCal, setMealCal] = useState('420');
  const [mealCarb, setMealCarb] = useState('45');
  const [mealProt, setMealProt] = useState('28');
  const [mealFat, setMealFat] = useState('12');

  const [wkType, setWkType] = useState<WorkoutEntry['type']>('Lari');
  const [wkDuration, setWkDuration] = useState('30');
  const [wkDist, setWkDist] = useState('4.2');
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  const [restingHr, setRestingHr] = useState(String(currentRecord.vitals.restingHr));
  const [spo2, setSpo2] = useState(String(currentRecord.vitals.spo2));
  const [systolic, setSystolic] = useState(String(currentRecord.vitals.systolic));
  const [diastolic, setDiastolic] = useState(String(currentRecord.vitals.diastolic));
  const [stress, setStress] = useState(currentRecord.vitals.stressLevel);
  const [mood, setMood] = useState(currentRecord.vitals.mood);

  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Tarik Napas' | 'Tahan' | 'Hembuskan'>('Tarik Napas');
  const [breathCountdown, setBreathCountdown] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);

  useEffect(() => {
    if (modal === 'sleep') {
      setBedTime(currentRecord.sleep.bedTime);
      setWakeTime(currentRecord.sleep.wakeTime);
      setSleepQuality(currentRecord.sleep.qualityScore);
      setSleepNote(currentRecord.sleep.note ?? '');
    } else if (modal === 'body') {
      setWeightInput(String(state.profile.weightKg));
      setHeightInput(String(state.profile.heightCm));
      setWaistInput(String(state.profile.waistCm));
      setBodyNote('');
    } else if (modal === 'vitals') {
      setRestingHr(String(currentRecord.vitals.restingHr));
      setSpo2(String(currentRecord.vitals.spo2));
      setSystolic(String(currentRecord.vitals.systolic));
      setDiastolic(String(currentRecord.vitals.diastolic));
      setStress(currentRecord.vitals.stressLevel);
      setMood(currentRecord.vitals.mood);
    }
  }, [modal, currentRecord, state.profile]);

  useEffect(() => {
    if (!liveWalking) return;
    const id = window.setInterval(() => {
      addSteps(8);
    }, 1000);
    return () => window.clearInterval(id);
  }, [liveWalking]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!breathRunning) return;
    const id = window.setInterval(() => {
      setBreathCountdown((prev) => {
        if (prev > 1) return prev - 1;
        if (breathPhase === 'Tarik Napas') {
          setBreathPhase('Tahan');
          return 7;
        }
        if (breathPhase === 'Tahan') {
          setBreathPhase('Hembuskan');
          return 8;
        }
        setBreathPhase('Tarik Napas');
        setBreathCycles((c) => c + 1);
        return 4;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathRunning, breathPhase]);

  if (!modal) return null;

  const computeSleepMinutes = (bed: string, wake: string): number => {
    const [bh, bm] = bed.split(':').map(Number);
    const [wh, wm] = wake.split(':').map(Number);
    let start = bh * 60 + bm;
    let end = wh * 60 + wm;
    if (end <= start) end += 24 * 60;
    return end - start;
  };

  const handleSaveSleep = (e: React.FormEvent) => {
    e.preventDefault();
    const total = computeSleepMinutes(bedTime, wakeTime);
    const deepMinutes = Math.round(total * 0.24);
    const remMinutes = Math.round(total * 0.22);
    const awakeMinutes = Math.round(total * 0.05);
    const lightMinutes = Math.max(0, total - deepMinutes - remMinutes - awakeMinutes);
    updateSleep({
      bedTime,
      wakeTime,
      durationMinutes: total,
      deepMinutes,
      remMinutes,
      lightMinutes,
      awakeMinutes,
      qualityScore: sleepQuality,
      note: sleepNote.trim() || undefined,
    });
    onClose();
  };

  const handleSaveBody = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightInput);
    const h = parseFloat(heightInput);
    const waist = parseFloat(waistInput);
    if (w > 20 && h > 80) {
      logBodyMeasurement(w, h, Number.isFinite(waist) ? waist : undefined, bodyNote.trim() || undefined);
      onClose();
    }
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim()) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    addMeal({
      name: mealName.trim(),
      category: mealCat,
      calories: Number(mealCal) || 0,
      carbsG: Number(mealCarb) || 0,
      proteinG: Number(mealProt) || 0,
      fatG: Number(mealFat) || 0,
      time,
    });
    setMealName('');
  };

  const handleSaveWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, timerSeconds >= 60 ? Math.round(timerSeconds / 60) : Number(wkDuration) || 20);
    const cals = Math.round(mins * WORKOUT_CAL_PER_MIN[wkType]);
    const pts = Math.max(5, Math.round(mins * 0.65));
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    addWorkout({
      type: wkType,
      durationMinutes: mins,
      caloriesBurned: cals,
      heartPts: pts,
      distanceKm: ['Lari', 'Jalan Cepat', 'Bersepeda', 'Renang'].includes(wkType)
        ? parseFloat(wkDist) || undefined
        : undefined,
      time,
    });
    setTimerRunning(false);
    setTimerSeconds(0);
    onClose();
  };

  const handleSaveVitals = (e: React.FormEvent) => {
    e.preventDefault();
    updateVitals({
      restingHr: Number(restingHr) || 64,
      spo2: Math.min(100, Math.max(85, Number(spo2) || 98)),
      systolic: Number(systolic) || 118,
      diastolic: Number(diastolic) || 76,
      stressLevel: stress,
      mood,
    });
    onClose();
  };

  const previewBmi = calculateBmi(
    parseFloat(weightInput) || state.profile.weightKg,
    parseFloat(heightInput) || state.profile.heightCm,
  );

  const formatTimer = (secs: number) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div
      className="glass-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setLiveWalking(false);
          setBreathRunning(false);
          onClose();
        }
      }}
    >
      <div className="glass-modal" role="dialog" aria-modal="true">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {modal === 'steps' && <Footprints size={20} color="#7dd3fc" />}
            {modal === 'sleep' && <Moon size={20} color="#7dd3fc" />}
            {modal === 'body' && <Scale size={20} color="#7dd3fc" />}
            {modal === 'nutrition' && <Utensils size={20} color="#7dd3fc" />}
            {modal === 'workout' && <Dumbbell size={20} color="#7dd3fc" />}
            {modal === 'vitals' && <HeartPulse size={20} color="#7dd3fc" />}
            {modal === 'breathing' && <Wind size={20} color="#7dd3fc" />}
            {modal === 'wearable' && <Watch size={20} color="#7dd3fc" />}
            {modal === 'driving' && <Car size={20} color="#7dd3fc" />}
            {modal === 'cycle' && <CalendarHeart size={20} color="#7dd3fc" />}
            {modal === 'journal' && <BookOpen size={20} color="#7dd3fc" />}
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
              {modal === 'steps' && 'Catat Langkah & Pedometer'}
              {modal === 'sleep' && 'Catat Aktivitas Tidur'}
              {modal === 'body' && 'Berat & Tinggi Badan'}
              {modal === 'nutrition' && 'Nutrisi & Kalori Makanan'}
              {modal === 'workout' && 'Catat Sesi Olahraga'}
              {modal === 'vitals' && 'Tanda Vital & Suasana Hati'}
              {modal === 'breathing' && 'Relaksasi Napas 4-7-8'}
              {modal === 'wearable' && 'Koneksi Perangkat Wearable'}
              {modal === 'driving' && 'Mode Berkendara & Auto-Deteksi'}
              {modal === 'cycle' && 'Pelacak Siklus Lengkap'}
              {modal === 'journal' && 'Tambah Catatan Jurnal'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setLiveWalking(false);
              setBreathRunning(false);
              onClose();
            }}
            aria-label="Tutup"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.16)',
              background: 'rgba(255,255,255,0.08)',
              color: '#e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* STEPS MODAL */}
        {modal === 'steps' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="glass-subpanel" style={{ padding: 16, textAlign: 'center' }}>
              <div className="subtle-label">Total Langkah Saat Ini</div>
              <div className="tabular" style={{ fontSize: '2.1rem', fontWeight: 700, marginTop: 4 }}>
                {formatNumberID(currentRecord.steps)}
              </div>
              <div className="muted-text" style={{ marginTop: 2 }}>
                Target: {formatNumberID(state.targets.steps)} langkah
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[500, 1000, 2500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="glass-btn glass-btn-secondary"
                  onClick={() => addSteps(amt)}
                >
                  +{formatNumberID(amt)}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="number"
                className="glass-input"
                value={customSteps}
                onChange={(e) => setCustomSteps(e.target.value)}
                placeholder="Jumlah langkah"
                min={1}
              />
              <button
                type="button"
                className="glass-btn"
                onClick={() => {
                  const n = parseInt(customSteps, 10);
                  if (n > 0) addSteps(n);
                }}
              >
                <Plus size={16} /> Tambah
              </button>
            </div>

            <button
              type="button"
              className={`glass-btn ${liveWalking ? '' : 'glass-btn-secondary'}`}
              onClick={() => setLiveWalking((v) => !v)}
            >
              {liveWalking ? <Pause size={16} /> : <Play size={16} />}
              {liveWalking ? 'Hentikan Simulasi Pedometer Live' : 'Mulai Simulasi Pedometer Live'}
            </button>
          </div>
        )}

        {/* SLEEP MODAL */}
        {modal === 'sleep' && (
          <form onSubmit={handleSaveSleep} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="subtle-label">Waktu Tidur</span>
                <input
                  type="time"
                  className="glass-input"
                  value={bedTime}
                  onChange={(e) => setBedTime(e.target.value)}
                  required
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="subtle-label">Waktu Bangun</span>
                <input
                  type="time"
                  className="glass-input"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="glass-subpanel" style={{ padding: 14, textAlign: 'center' }}>
              <span className="subtle-label">Estimasi Durasi Tidur</span>
              <div className="tabular" style={{ fontSize: '1.6rem', fontWeight: 700, color: '#f8fafc', marginTop: 4 }}>
                {formatDurationHM(computeSleepMinutes(bedTime, wakeTime))}
              </div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="subtle-label">Kualitas Tidur</span>
                <span className="tabular" style={{ fontWeight: 700, color: '#7dd3fc' }}>
                  {sleepQuality}%
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={100}
                value={sleepQuality}
                onChange={(e) => setSleepQuality(Number(e.target.value))}
                className="glass-range"
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="subtle-label">Catatan (opsional)</span>
              <input
                type="text"
                className="glass-input"
                value={sleepNote}
                onChange={(e) => setSleepNote(e.target.value)}
                placeholder="Mis. Bangun lebih segar, tanpa kafein malam"
              />
            </label>

            <button type="submit" className="glass-btn">
              <CheckCircle2 size={16} /> Simpan Catatan Tidur
            </button>
          </form>
        )}

        {/* BODY METRICS MODAL */}
        {modal === 'body' && (
          <form onSubmit={handleSaveBody} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="subtle-label">Berat Badan (kg)</span>
                <input
                  type="number"
                  step="0.1"
                  min={25}
                  max={250}
                  className="glass-input"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  required
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="subtle-label">Tinggi Badan (cm)</span>
                <input
                  type="number"
                  step="0.5"
                  min={100}
                  max={230}
                  className="glass-input"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  required
                />
              </label>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="subtle-label">Lingkar Pinggang (cm)</span>
              <input
                type="number"
                step="0.5"
                min={45}
                max={180}
                className="glass-input"
                value={waistInput}
                onChange={(e) => setWaistInput(e.target.value)}
              />
            </label>

            <div className="glass-subpanel" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="subtle-label">Pratinjau BMI</span>
                <span className="glass-badge">{previewBmi.category}</span>
              </div>
              <div className="tabular" style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: 4 }}>
                {previewBmi.bmi}
              </div>
              <div
                style={{
                  position: 'relative',
                  height: 6,
                  borderRadius: 999,
                  marginTop: 8,
                  background: 'linear-gradient(90deg, rgba(148,163,184,0.35) 0%, #60a5fa 45%, #818cf8 100%)',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    left: `${previewBmi.percentPosition}%`,
                    transform: 'translateX(-50%)',
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: '#f8fafc',
                    boxShadow: '0 0 10px rgba(125,211,252,0.85)',
                  }}
                />
              </div>
            </div>

            <input
              type="text"
              className="glass-input"
              value={bodyNote}
              onChange={(e) => setBodyNote(e.target.value)}
              placeholder="Catatan pengukuran (opsional)"
            />

            <button type="submit" className="glass-btn">
              <CheckCircle2 size={16} /> Simpan Berat & Tinggi
            </button>
          </form>
        )}

        {/* NUTRITION MODAL */}
        {modal === 'nutrition' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div className="subtle-label" style={{ marginBottom: 8 }}>
                Tambah Cepat Menu Sehat
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {PRESET_MEALS.map((pm) => (
                  <button
                    key={pm.name}
                    type="button"
                    className="glass-pill"
                    style={{ fontSize: '0.73rem', padding: '6px 10px' }}
                    onClick={() => {
                      const now = new Date();
                      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                      addMeal({ ...pm, time });
                    }}
                  >
                    + {pm.name} ({pm.calories} kcal)
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddMeal} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 8 }}>
                <input
                  type="text"
                  className="glass-input"
                  placeholder="Nama makanan"
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                  required
                />
                <select
                  className="glass-select"
                  value={mealCat}
                  onChange={(e) => setMealCat(e.target.value as MealEntry['category'])}
                >
                  <option value="Sarapan">Sarapan</option>
                  <option value="Makan Siang">Makan Siang</option>
                  <option value="Makan Malam">Makan Malam</option>
                  <option value="Camilan">Camilan</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                <input type="number" className="glass-input" placeholder="Kkal" value={mealCal} onChange={(e) => setMealCal(e.target.value)} />
                <input type="number" className="glass-input" placeholder="Karbo" value={mealCarb} onChange={(e) => setMealCarb(e.target.value)} />
                <input type="number" className="glass-input" placeholder="Prot" value={mealProt} onChange={(e) => setMealProt(e.target.value)} />
                <input type="number" className="glass-input" placeholder="Lemak" value={mealFat} onChange={(e) => setMealFat(e.target.value)} />
              </div>
              <button type="submit" className="glass-btn">
                <Plus size={16} /> Catat Makanan
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="subtle-label">Daftar Makanan Hari Ini ({currentRecord.meals.length})</div>
              {currentRecord.meals.length === 0 ? (
                <div className="muted-text">Belum ada makanan dicatat.</div>
              ) : (
                currentRecord.meals.map((m) => (
                  <div
                    key={m.id}
                    className="glass-subpanel"
                    style={{
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{m.name}</div>
                      <div className="muted-text tabular">
                        {m.category} • {m.time} • K {m.carbsG}g / P {m.proteinG}g / L {m.fatG}g
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="tabular" style={{ fontWeight: 700, color: '#e2e8f0', fontSize: '0.86rem' }}>
                        {m.calories} kcal
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMeal(m.id)}
                        aria-label="Hapus makanan"
                        style={{ background: 'transparent', border: 'none', color: 'rgba(203,213,225,0.6)', cursor: 'pointer' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* WORKOUT MODAL */}
        {modal === 'workout' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="glass-subpanel" style={{ padding: 14, textAlign: 'center' }}>
              <div className="subtle-label">Timer Olahraga Live</div>
              <div className="tabular" style={{ fontSize: '2rem', fontWeight: 700, margin: '6px 0' }}>
                {formatTimer(timerSeconds)}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                <button type="button" className="glass-btn" style={{ padding: '8px 16px' }} onClick={() => setTimerRunning((v) => !v)}>
                  {timerRunning ? <Pause size={15} /> : <Play size={15} />}
                  {timerRunning ? 'Jeda' : 'Mulai'}
                </button>
                <button
                  type="button"
                  className="glass-btn glass-btn-secondary"
                  style={{ padding: '8px 14px' }}
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSeconds(0);
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveWorkout} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="subtle-label">Jenis Olahraga</span>
                <select className="glass-select" value={wkType} onChange={(e) => setWkType(e.target.value as WorkoutEntry['type'])}>
                  {Object.keys(WORKOUT_CAL_PER_MIN).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="subtle-label">Durasi (menit)</span>
                  <input type="number" min={1} max={300} className="glass-input" value={wkDuration} onChange={(e) => setWkDuration(e.target.value)} />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="subtle-label">Jarak (km, opsional)</span>
                  <input type="number" step="0.1" min={0} className="glass-input" value={wkDist} onChange={(e) => setWkDist(e.target.value)} />
                </label>
              </div>
              <button type="submit" className="glass-btn">
                <CheckCircle2 size={16} /> Simpan Sesi Olahraga
              </button>
            </form>

            {currentRecord.workouts.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="subtle-label">Sesi Hari Ini</div>
                {currentRecord.workouts.map((w) => (
                  <div
                    key={w.id}
                    className="glass-subpanel"
                    style={{
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{w.type}</div>
                      <div className="muted-text tabular">
                        {w.durationMinutes} min • {w.caloriesBurned} kcal • +{w.heartPts} Heart Pts
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeWorkout(w.id)}
                      aria-label="Hapus olahraga"
                      style={{ background: 'transparent', border: 'none', color: 'rgba(203,213,225,0.6)', cursor: 'pointer' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VITALS MODAL */}
        {modal === 'vitals' && (
          <form onSubmit={handleSaveVitals} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span className="subtle-label">Detak Jantung (bpm)</span>
                <input type="number" className="glass-input" value={restingHr} onChange={(e) => setRestingHr(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span className="subtle-label">SpO2 (%)</span>
                <input type="number" min={85} max={100} className="glass-input" value={spo2} onChange={(e) => setSpo2(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span className="subtle-label">Sistolik (mmHg)</span>
                <input type="number" className="glass-input" value={systolic} onChange={(e) => setSystolic(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span className="subtle-label">Diastolik (mmHg)</span>
                <input type="number" className="glass-input" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} />
              </label>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="subtle-label">Tingkat Stres</span>
                <span className="tabular" style={{ fontWeight: 700, color: '#7dd3fc' }}>
                  {stress}/100
                </span>
              </div>
              <input type="range" min={5} max={100} value={stress} onChange={(e) => setStress(Number(e.target.value))} className="glass-range" />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="subtle-label">Suasana Hati</span>
              <select className="glass-select" value={mood} onChange={(e) => setMood(e.target.value as typeof mood)}>
                <option value="Sangat Baik">Sangat Baik</option>
                <option value="Baik">Baik</option>
                <option value="Biasa">Biasa</option>
                <option value="Lelah">Lelah</option>
                <option value="Stres">Stres</option>
              </select>
            </label>

            <button type="submit" className="glass-btn">
              <CheckCircle2 size={16} /> Simpan Tanda Vital
            </button>
          </form>
        )}

        {/* BREATHING 4-7-8 MODAL */}
        {modal === 'breathing' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: '8px 0' }}>
            <div className="subtle-label" style={{ textAlign: 'center' }}>
              Teknik 4-7-8 membantu menurunkan detak jantung & stres sebelum tidur.
            </div>
            <div
              style={{
                width: 170,
                height: 170,
                borderRadius: '50%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(129, 140, 248, 0.14) 65%, transparent 100%)',
                border: '1px solid rgba(147, 197, 253, 0.4)',
                boxShadow: '0 0 36px rgba(56, 189, 248, 0.24)',
                transform:
                  breathRunning && breathPhase === 'Tarik Napas'
                    ? 'scale(1.12)'
                    : breathRunning && breathPhase === 'Hembuskan'
                      ? 'scale(0.92)'
                      : 'scale(1.04)',
                transition: 'transform 1.2s ease-in-out',
              }}
            >
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#7dd3fc' }}>{breathPhase}</div>
              <div className="tabular" style={{ fontSize: '2.6rem', fontWeight: 700 }}>
                {breathCountdown}
              </div>
            </div>
            <div className="muted-text tabular">Siklus selesai: {breathCycles}</div>
            <button
              type="button"
              className="glass-btn"
              onClick={() => {
                if (breathRunning) {
                  setBreathRunning(false);
                } else {
                  setBreathPhase('Tarik Napas');
                  setBreathCountdown(4);
                  setBreathRunning(true);
                }
              }}
            >
              {breathRunning ? <Pause size={16} /> : <Play size={16} />}
              {breathRunning ? 'Hentikan Latihan' : 'Mulai Pernapasan 4-7-8'}
            </button>
          </div>
        )}

        {/* WEARABLE MODAL */}
        {modal === 'wearable' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {state.wearable.connected ? (
              <>
                <div className="glass-subpanel" style={{ padding: 15 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{state.wearable.deviceName}</div>
                      <div className="muted-text">
                        {state.wearable.deviceType} • Terhubung ({state.wearable.connectionMode === 'bluetooth' ? 'Bluetooth BLE' : 'Sinkronisasi Cepat'})
                      </div>
                    </div>
                    <span className="glass-badge tabular">{state.wearable.batteryPercent}%</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                    <div className="glass-subpanel" style={{ padding: 10, textAlign: 'center' }}>
                      <div className="muted-text">Detak Jantung Live</div>
                      <div className="tabular" style={{ fontSize: '1.3rem', fontWeight: 700, marginTop: 2 }}>
                        {state.wearable.liveHr} bpm
                      </div>
                    </div>
                    <div className="glass-subpanel" style={{ padding: 10, textAlign: 'center' }}>
                      <div className="muted-text">Sinkron Terakhir</div>
                      <div className="tabular" style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: 4 }}>
                        {state.wearable.lastSyncedAt ?? '-'}
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button type="button" className="glass-btn" onClick={syncWearableNow}>
                    <RefreshCw size={15} /> Sinkronkan
                  </button>
                  <button type="button" className="glass-btn glass-btn-secondary" onClick={disconnectWearable}>
                    Putuskan
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="subtle-label" style={{ margin: 0, lineHeight: 1.5 }}>
                  Hubungkan smartwatch, smartband, atau sensor detak jantung (BLE Heart Rate) untuk sinkronisasi langkah, tidur, dan BPM otomatis.
                </p>
                <button type="button" className="glass-btn" onClick={connectBluetoothWearable}>
                  <Bluetooth size={16} /> Pindai Wearable Bluetooth (BLE)
                </button>
                <div className="muted-text" style={{ marginTop: 4 }}>
                  Atau hubungkan cepat perangkat populer:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(
                    [
                      ['Galaxy Watch 7', 'Smartwatch'],
                      ['Xiaomi Smart Band 9', 'Smartband'],
                      ['Garmin Forerunner 265', 'Smartwatch'],
                      ['Polar H10 HR Sensor', 'HR Strap'],
                    ] as const
                  ).map(([name, dtype]) => (
                    <button
                      key={name}
                      type="button"
                      className="glass-btn glass-btn-secondary"
                      style={{ justifyContent: 'space-between' }}
                      onClick={() => connectSimulatedWearable(name, dtype)}
                    >
                      <span>{name}</span>
                      <span className="muted-text">{dtype}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* DRIVING MODE MODAL */}
        {modal === 'driving' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div className="glass-subpanel" style={{ padding: 15, textAlign: 'center' }}>
              <div className="subtle-label">Status Deteksi Berkendara</div>
              <div className="tabular" style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: 4 }}>
                {state.driving.currentSpeedKmh} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>km/jam</span>
              </div>
              <div className="muted-text" style={{ marginTop: 4 }}>
                {state.driving.isDriving
                  ? 'Mode Berkendara AKTIF — langkah dijeda otomatis'
                  : 'Siaga — aktif otomatis saat kecepatan ≥ 20 km/jam'}
              </div>
            </div>

            <label
              className="glass-subpanel"
              style={{
                padding: '11px 13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>Deteksi Otomatis Berkendara</div>
                <div className="muted-text">Jeda penghitungan langkah palsu saat di motor/mobil</div>
              </div>
              <input
                type="checkbox"
                checked={state.driving.autoDetectEnabled}
                onChange={(e) => setDrivingAutoDetect(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button type="button" className="glass-btn" onClick={toggleDrivingModeManual}>
                <Car size={15} /> {state.driving.isDriving ? 'Akhiri Berkendara' : 'Aktifkan Manual'}
              </button>
              <button type="button" className="glass-btn glass-btn-secondary" onClick={startGpsDrivingSensor}>
                <Radio size={15} /> {state.driving.sensorActive ? 'Hentikan GPS' : 'Sensor GPS'}
              </button>
            </div>

            <div>
              <div className="muted-text" style={{ marginBottom: 6 }}>
                Simulasi Kecepatan (uji deteksi otomatis):
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <button type="button" className="glass-btn glass-btn-secondary" onClick={() => simulateDrivingSpeed(0)}>
                  0 km/j
                </button>
                <button type="button" className="glass-btn glass-btn-secondary" onClick={() => simulateDrivingSpeed(35)}>
                  35 km/j
                </button>
                <button type="button" className="glass-btn glass-btn-secondary" onClick={() => simulateDrivingSpeed(65)}>
                  65 km/j
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CYCLE TRACKING MODAL */}
        {modal === 'cycle' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCycle({
                lastPeriodStart: cycleStart,
                cycleLengthDays: Math.max(21, Math.min(40, Number(cycleLen) || 28)),
                periodLengthDays: Math.max(2, Math.min(10, Number(periodLen) || 5)),
                flowLevel: cycleFlow,
                symptoms: cycleSymptoms,
                note: cycleNote,
              });
              onClose();
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="subtle-label">Hari Pertama Siklus Terakhir</span>
              <input type="date" className="glass-input" value={cycleStart} onChange={(e) => setCycleStart(e.target.value)} required />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span className="subtle-label">Panjang Siklus (hari)</span>
                <input type="number" min={21} max={40} className="glass-input" value={cycleLen} onChange={(e) => setCycleLen(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span className="subtle-label">Durasi Haid (hari)</span>
                <input type="number" min={2} max={10} className="glass-input" value={periodLen} onChange={(e) => setPeriodLen(e.target.value)} />
              </label>
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="subtle-label">Intensitas</span>
              <select className="glass-select" value={cycleFlow} onChange={(e) => setCycleFlow(e.target.value as CycleTrackingState['flowLevel'])}>
                <option value="Tidak Ada">Tidak Ada</option>
                <option value="Ringan">Ringan</option>
                <option value="Sedang">Sedang</option>
                <option value="Deras">Deras</option>
              </select>
            </label>
            <div>
              <div className="subtle-label" style={{ marginBottom: 6 }}>Gejala & Kondisi</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['Energi Stabil', 'Kram Ringan', 'Lelah', 'Sakit Kepala', 'Mood Sensitif', 'Tidur Nyenyak'].map((sym) => {
                  const active = cycleSymptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() =>
                        setCycleSymptoms((prev) =>
                          prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym],
                        )
                      }
                      style={{
                        border: '1px solid',
                        borderColor: active ? 'rgba(147,197,253,0.45)' : 'rgba(255,255,255,0.12)',
                        background: active ? 'rgba(96,165,250,0.2)' : 'rgba(255,255,255,0.04)',
                        color: active ? '#e0f2fe' : 'rgba(203,213,225,0.75)',
                        borderRadius: 999,
                        padding: '5px 10px',
                        fontSize: '0.73rem',
                        cursor: 'pointer',
                      }}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>
            <input
              type="text"
              className="glass-input"
              value={cycleNote}
              onChange={(e) => setCycleNote(e.target.value)}
              placeholder="Catatan tambahan siklus"
            />
            <button type="submit" className="glass-btn">
              <CheckCircle2 size={16} /> Simpan Siklus
            </button>
          </form>
        )}

        {/* JOURNAL NOTE MODAL */}
        {modal === 'journal' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!journalTitle.trim()) return;
              addJournalNote({
                title: journalTitle.trim(),
                category: journalCat,
                detail: journalDetail.trim() || 'Catatan aktivitas harian.',
              });
              setJournalTitle('');
              setJournalDetail('');
              onClose();
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <input
              type="text"
              className="glass-input"
              placeholder="Judul catatan (mis. Lari sore di taman)"
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
              required
            />
            <select className="glass-select" value={journalCat} onChange={(e) => setJournalCat(e.target.value as JournalNote['category'])}>
              <option value="Catatan">Catatan</option>
              <option value="Aktivitas">Aktivitas</option>
              <option value="Kesehatan">Kesehatan</option>
              <option value="Berkendara">Berkendara</option>
              <option value="Siklus">Siklus</option>
            </select>
            <textarea
              rows={3}
              className="glass-input"
              placeholder="Tulis detail kondisi tubuh, energi, atau aktivitasmu hari ini..."
              value={journalDetail}
              onChange={(e) => setJournalDetail(e.target.value)}
              style={{ resize: 'vertical' }}
            />
            <button type="submit" className="glass-btn">
              <CheckCircle2 size={16} /> Simpan ke Jurnal
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
