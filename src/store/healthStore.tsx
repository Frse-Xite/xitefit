import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AppToast,
  CycleTrackingState,
  DailyRecord,
  DailyTargets,
  HealthState,
  JournalNote,
  MealEntry,
  NotificationSettings,
  SleepLog,
  UserProfile,
  VitalEntry,
  WearableState,
  WorkoutEntry,
} from '../types/health';
import { formatDurationHM, formatNumberID, getDateKey } from '../utils/calculations';

const STORAGE_KEY = 'xitefit_health_state_v4';
const CLOUD_BACKUP_KEY = 'xitefit_google_cloud_mirror_v4';

function makeGoogleAvatarSvg(initials: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#6366f1"/>
      </linearGradient>
    </defs>
    <rect width="128" height="128" rx="64" fill="url(#g)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="48" font-weight="700">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getInitialBrowserPermission(): NotificationSettings['browserPermission'] {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

function getNowHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function createInitialState(): HealthState {
  const today = getDateKey(0);
  const d1 = getDateKey(-1);
  const d2 = getDateKey(-2);
  const d3 = getDateKey(-3);
  const d4 = getDateKey(-4);
  const d5 = getDateKey(-5);
  const d6 = getDateKey(-6);

  const defaultHabits: HealthState['habits'] = [
    { id: 'h1', title: 'Minum Air Bangun Tidur', iconName: 'droplets', targetText: '500 ml pagi', streak: 9 },
    { id: 'h2', title: 'Jalan Kaki 30 Menit', iconName: 'footprints', targetText: 'Minimal 3.000 langkah', streak: 6 },
    { id: 'h3', title: 'Peregangan & Mobilitas', iconName: 'activity', targetText: '10 menit', streak: 4 },
    { id: 'h4', title: 'Tidur Sebelum 23:00', iconName: 'moon', targetText: '7–8 jam berkualitas', streak: 5 },
    { id: 'h5', title: 'Tanpa Gula Tambahan', iconName: 'utensils', targetText: 'Sepanjang hari', streak: 3 },
  ];

  const records: Record<string, DailyRecord> = {
    [today]: {
      date: today,
      steps: 7762,
      activeCalories: 76,
      distanceKm: 4.79,
      heartPts: 23,
      moveMinutes: 108,
      hourlyActivity: [
        2, 2, 2, 2, 2, 16, 8, 11, 27, 37, 15, 34, 21, 14, 78, 52, 92, 68, 43, 12, 24, 52, 20, 4,
      ],
      waterMl: 1750,
      sleep: {
        bedTime: '22:45',
        wakeTime: '06:20',
        durationMinutes: 455,
        deepMinutes: 112,
        remMinutes: 104,
        lightMinutes: 215,
        awakeMinutes: 24,
        qualityScore: 88,
        note: 'Tidur nyenyak, bangun segar',
      },
      meals: [
        {
          id: 'm1',
          name: 'Oatmeal Pisang & Madu',
          category: 'Sarapan',
          calories: 340,
          carbsG: 58,
          proteinG: 11,
          fatG: 7,
          time: '07:30',
        },
        {
          id: 'm2',
          name: 'Nasi Merah & Ayam Bakar',
          category: 'Makan Siang',
          calories: 560,
          carbsG: 62,
          proteinG: 42,
          fatG: 14,
          time: '12:45',
        },
        {
          id: 'm3',
          name: 'Greek Yogurt & Kacang Almond',
          category: 'Camilan',
          calories: 210,
          carbsG: 16,
          proteinG: 14,
          fatG: 10,
          time: '16:10',
        },
      ],
      workouts: [
        {
          id: 'w1',
          type: 'Jalan Cepat',
          durationMinutes: 32,
          caloriesBurned: 165,
          heartPts: 15,
          distanceKm: 2.6,
          time: '06:45',
        },
      ],
      vitals: {
        restingHr: 62,
        currentHr: 74,
        spo2: 98,
        stressLevel: 28,
        systolic: 118,
        diastolic: 76,
        mood: 'Sangat Baik',
      },
      completedHabits: ['h1', 'h2', 'h3'],
    },
    [d1]: {
      date: d1,
      steps: 10420,
      activeCalories: 412,
      distanceKm: 7.6,
      heartPts: 36,
      moveMinutes: 132,
      hourlyActivity: [
        2, 2, 2, 2, 2, 8, 45, 72, 34, 22, 18, 25, 48, 30, 26, 40, 62, 84, 55, 22, 14, 10, 4, 2,
      ],
      waterMl: 2500,
      sleep: {
        bedTime: '22:30',
        wakeTime: '06:15',
        durationMinutes: 465,
        deepMinutes: 120,
        remMinutes: 110,
        lightMinutes: 215,
        awakeMinutes: 20,
        qualityScore: 91,
      },
      meals: [
        {
          id: 'm-d1-1',
          name: 'Telur Rebus & Roti Gandum',
          category: 'Sarapan',
          calories: 380,
          carbsG: 38,
          proteinG: 22,
          fatG: 14,
          time: '07:20',
        },
        {
          id: 'm-d1-2',
          name: 'Salmon Panggang & Quinoa',
          category: 'Makan Siang',
          calories: 620,
          carbsG: 48,
          proteinG: 44,
          fatG: 24,
          time: '13:00',
        },
      ],
      workouts: [
        {
          id: 'w-d1-1',
          type: 'Lari',
          durationMinutes: 35,
          caloriesBurned: 340,
          heartPts: 28,
          distanceKm: 5.2,
          time: '06:30',
        },
      ],
      vitals: {
        restingHr: 61,
        currentHr: 70,
        spo2: 99,
        stressLevel: 24,
        systolic: 116,
        diastolic: 75,
        mood: 'Sangat Baik',
      },
      completedHabits: ['h1', 'h2', 'h3', 'h4', 'h5'],
    },
    [d2]: {
      date: d2,
      steps: 8540,
      activeCalories: 310,
      distanceKm: 6.1,
      heartPts: 27,
      moveMinutes: 98,
      hourlyActivity: [
        2, 2, 2, 2, 2, 4, 15, 38, 42, 28, 16, 22, 54, 44, 30, 36, 58, 66, 38, 18, 12, 8, 4, 2,
      ],
      waterMl: 2250,
      sleep: {
        bedTime: '23:15',
        wakeTime: '06:30',
        durationMinutes: 435,
        deepMinutes: 96,
        remMinutes: 98,
        lightMinutes: 215,
        awakeMinutes: 26,
        qualityScore: 82,
      },
      meals: [],
      workouts: [],
      vitals: {
        restingHr: 64,
        currentHr: 76,
        spo2: 98,
        stressLevel: 35,
        systolic: 120,
        diastolic: 78,
        mood: 'Baik',
      },
      completedHabits: ['h1', 'h2', 'h4'],
    },
    [d3]: {
      date: d3,
      steps: 6210,
      activeCalories: 235,
      distanceKm: 4.4,
      heartPts: 18,
      moveMinutes: 74,
      hourlyActivity: [
        2, 2, 2, 2, 2, 4, 10, 20, 32, 24, 18, 30, 42, 26, 20, 28, 44, 52, 30, 14, 10, 6, 3, 2,
      ],
      waterMl: 1800,
      sleep: {
        bedTime: '23:40',
        wakeTime: '06:20',
        durationMinutes: 400,
        deepMinutes: 82,
        remMinutes: 88,
        lightMinutes: 202,
        awakeMinutes: 28,
        qualityScore: 76,
      },
      meals: [],
      workouts: [],
      vitals: {
        restingHr: 66,
        currentHr: 78,
        spo2: 98,
        stressLevel: 44,
        systolic: 121,
        diastolic: 79,
        mood: 'Biasa',
      },
      completedHabits: ['h1', 'h3'],
    },
    [d4]: {
      date: d4,
      steps: 11890,
      activeCalories: 495,
      distanceKm: 8.8,
      heartPts: 42,
      moveMinutes: 146,
      hourlyActivity: [
        2, 2, 2, 2, 2, 12, 55, 86, 48, 30, 22, 34, 56, 40, 35, 50, 74, 88, 60, 26, 15, 8, 4, 2,
      ],
      waterMl: 2750,
      sleep: {
        bedTime: '22:20',
        wakeTime: '06:25',
        durationMinutes: 485,
        deepMinutes: 128,
        remMinutes: 118,
        lightMinutes: 221,
        awakeMinutes: 18,
        qualityScore: 94,
      },
      meals: [],
      workouts: [],
      vitals: {
        restingHr: 60,
        currentHr: 68,
        spo2: 99,
        stressLevel: 20,
        systolic: 115,
        diastolic: 74,
        mood: 'Sangat Baik',
      },
      completedHabits: ['h1', 'h2', 'h3', 'h4', 'h5'],
    },
    [d5]: {
      date: d5,
      steps: 9120,
      activeCalories: 355,
      distanceKm: 6.7,
      heartPts: 31,
      moveMinutes: 112,
      hourlyActivity: [
        2, 2, 2, 2, 2, 6, 22, 46, 38, 25, 20, 32, 48, 36, 42, 56, 68, 72, 40, 20, 14, 10, 4, 2,
      ],
      waterMl: 2200,
      sleep: {
        bedTime: '22:55',
        wakeTime: '06:25',
        durationMinutes: 450,
        deepMinutes: 108,
        remMinutes: 102,
        lightMinutes: 216,
        awakeMinutes: 24,
        qualityScore: 86,
      },
      meals: [],
      workouts: [],
      vitals: {
        restingHr: 63,
        currentHr: 72,
        spo2: 98,
        stressLevel: 30,
        systolic: 118,
        diastolic: 76,
        mood: 'Baik',
      },
      completedHabits: ['h1', 'h2', 'h4'],
    },
    [d6]: {
      date: d6,
      steps: 7480,
      activeCalories: 280,
      distanceKm: 5.3,
      heartPts: 22,
      moveMinutes: 89,
      hourlyActivity: [
        2, 2, 2, 2, 2, 5, 18, 34, 30, 22, 18, 26, 44, 32, 28, 38, 52, 60, 34, 18, 12, 8, 4, 2,
      ],
      waterMl: 2000,
      sleep: {
        bedTime: '23:10',
        wakeTime: '06:30',
        durationMinutes: 440,
        deepMinutes: 100,
        remMinutes: 96,
        lightMinutes: 218,
        awakeMinutes: 26,
        qualityScore: 84,
      },
      meals: [],
      workouts: [],
      vitals: {
        restingHr: 64,
        currentHr: 75,
        spo2: 98,
        stressLevel: 32,
        systolic: 119,
        diastolic: 77,
        mood: 'Baik',
      },
      completedHabits: ['h1', 'h2'],
    },
  };

  return {
    profile: {
      name: 'Pengguna',
      age: 26,
      gender: 'male',
      heightCm: 173,
      weightKg: 68.5,
      waistCm: 79,
      neckCm: 37,
      activityLevel: 'moderate',
      bloodType: 'O+',
    },
    targets: {
      steps: 10000,
      activeCalories: 450,
      intakeCalories: 2150,
      waterMl: 2500,
      sleepHours: 8,
      heartPts: 30,
      moveMinutes: 120,
      targetWeightKg: 65.0,
    },
    records,
    weightHistory: [
      { id: 'wh1', date: getDateKey(-28), weightKg: 71.2, heightCm: 173, waistCm: 82, note: 'Mulai program' },
      { id: 'wh2', date: getDateKey(-21), weightKg: 70.4, heightCm: 173, waistCm: 81.2 },
      { id: 'wh3', date: getDateKey(-14), weightKg: 69.8, heightCm: 173, waistCm: 80.5 },
      { id: 'wh4', date: getDateKey(-7), weightKg: 69.1, heightCm: 173, waistCm: 79.8 },
      { id: 'wh5', date: today, weightKg: 68.5, heightCm: 173, waistCm: 79.0, note: 'Progres stabil' },
    ],
    habits: defaultHabits,
    selectedDate: today,
    account: {
      isSignedIn: false,
      email: '',
      displayName: '',
      googlePhotoUrl: null,
      customPhotoUrl: null,
      photoSource: 'google',
      autoSync: true,
      lastSyncedAt: null,
      syncStatus: 'idle',
    },
    notifications: {
      goalAlertsEnabled: true,
      midnightSummaryEnabled: true,
      browserPermission: getInitialBrowserPermission(),
    },
    wearable: {
      connected: false,
      deviceName: '',
      deviceType: 'Smartwatch',
      connectionMode: null,
      batteryPercent: 86,
      liveHr: 72,
      lastSyncedAt: null,
      detectedPromptDevice: null,
    },
    driving: {
      autoDetectEnabled: true,
      isDriving: false,
      currentSpeedKmh: 0,
      startedAt: null,
      sensorActive: false,
      sessions: [
        {
          id: 'drv1',
          date: today,
          startTime: '08:15',
          endTime: '08:42',
          durationMinutes: 27,
          avgSpeedKmh: 38,
          distanceKm: 14.2,
          autoDetected: true,
        },
      ],
    },
    cycle: {
      enabled: true,
      lastPeriodStart: getDateKey(-11),
      cycleLengthDays: 28,
      periodLengthDays: 5,
      symptoms: ['Energi Stabil'],
      flowLevel: 'Tidak Ada',
      note: 'Kondisi tubuh bugar, tidur teratur',
    },
    journalNotes: [
      {
        id: 'jn1',
        date: today,
        time: '07:15',
        title: 'Refleksi Pagi',
        category: 'Catatan',
        detail: 'Bangun tidur terasa lebih segar setelah menjaga jam tidur di bawah 23:00.',
      },
    ],
  };
}

interface HealthContextValue {
  state: HealthState;
  currentRecord: DailyRecord;
  availableDates: string[];
  activeAvatarUrl: string | null;
  toasts: AppToast[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, message: string, kind?: AppToast['kind']) => void;
  setSelectedDate: (date: string) => void;
  addSteps: (steps: number) => void;
  addWater: (ml: number) => void;
  updateSleep: (sleep: SleepLog) => void;
  addMeal: (meal: Omit<MealEntry, 'id'>) => void;
  removeMeal: (id: string) => void;
  addWorkout: (workout: Omit<WorkoutEntry, 'id'>) => void;
  removeWorkout: (id: string) => void;
  updateVitals: (vitals: Partial<VitalEntry>) => void;
  toggleHabit: (habitId: string) => void;
  updateTargets: (targets: Partial<DailyTargets>) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  logBodyMeasurement: (weightKg: number, heightCm: number, waistCm?: number, note?: string) => void;
  deleteWeightLog: (id: string) => void;
  signInWithGoogle: (emailInput?: string, nameInput?: string, photoUrl?: string) => void;
  signOutGoogle: () => void;
  syncNowWithGoogle: () => void;
  setCustomAvatar: (dataUrl: string) => void;
  useGoogleAvatar: () => void;
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;
  requestBrowserNotificationPermission: () => Promise<void>;
  triggerMidnightSummary: () => void;
  // Wearable
  connectBluetoothWearable: () => Promise<void>;
  connectSimulatedWearable: (deviceName: string, deviceType: WearableState['deviceType']) => void;
  disconnectWearable: () => void;
  syncWearableNow: () => void;
  dismissDetectedWearable: () => void;
  // Driving Mode
  setDrivingAutoDetect: (enabled: boolean) => void;
  toggleDrivingModeManual: () => void;
  simulateDrivingSpeed: (speedKmh: number) => void;
  startGpsDrivingSensor: () => void;
  // Cycle Tracking
  updateCycle: (patch: Partial<CycleTrackingState>) => void;
  // Journal
  addJournalNote: (note: Omit<JournalNote, 'id' | 'date' | 'time'>) => void;
  removeJournalNote: (id: string) => void;
  resetDemoData: () => void;
}

const HealthContext = createContext<HealthContextValue | null>(null);

export const HealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<HealthState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as HealthState;
        if (parsed && parsed.profile && parsed.records && parsed.wearable && parsed.driving && parsed.cycle) {
          return parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return createInitialState();
  });

  const [toasts, setToasts] = useState<AppToast[]>([]);
  const notifiedGoalsRef = useRef<Set<string>>(new Set());
  const gpsWatchIdRef = useRef<number | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, message: string, kind: AppToast['kind'] = 'info') => {
      const timestamp = getNowHHMM();
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ id, title, message, kind, timestamp }, ...prev].slice(0, 3));

      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(`XiteFit — ${title}`, { body: message, icon: '/favicon.svg' });
        } catch {
          // ignore
        }
      }

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5500);
    },
    [],
  );

  // Persist to localStorage & auto-sync to Google Cloud mirror
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (state.account.isSignedIn && state.account.autoSync) {
        localStorage.setItem(
          `${CLOUD_BACKUP_KEY}_${state.account.email}`,
          JSON.stringify({ syncedAt: new Date().toISOString(), data: state }),
        );
      }
    } catch {
      // ignore quota
    }
  }, [state]);

  // Auto-detect already-paired Bluetooth wearable via Web Bluetooth getDevices()
  useEffect(() => {
    if (!state.account.isSignedIn || state.wearable.connected) return;
    const nav = navigator as Navigator & {
      bluetooth?: {
        getDevices?: () => Promise<Array<{ name?: string; gatt?: { connected?: boolean } }>>;
      };
    };
    if (!nav.bluetooth?.getDevices) return;
    nav.bluetooth
      .getDevices()
      .then((devices) => {
        const paired = devices.find((d) => d.name);
        if (paired?.name) {
          setState((prev) => ({
            ...prev,
            wearable: { ...prev.wearable, detectedPromptDevice: paired.name ?? 'Wearable Bluetooth' },
          }));
        }
      })
      .catch(() => {
        // ignore unsupported permissions
      });
  }, [state.account.isSignedIn, state.wearable.connected]);

  // Live heart-rate subtle pulse when wearable is connected (also earns Heart Pts when HR elevated)
  useEffect(() => {
    if (!state.wearable.connected) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (!prev.wearable.connected) return prev;
        const jitter = Math.floor(Math.random() * 5) - 2;
        const nextHr = Math.min(130, Math.max(54, prev.wearable.liveHr + jitter));
        const key = prev.selectedDate;
        const rec = prev.records[key];
        return {
          ...prev,
          wearable: { ...prev.wearable, liveHr: nextHr },
          records: rec
            ? {
                ...prev.records,
                [key]: {
                  ...rec,
                  vitals: { ...rec.vitals, currentHr: nextHr },
                },
              }
            : prev.records,
        };
      });
    }, 4000);
    return () => window.clearInterval(id);
  }, [state.wearable.connected]);

  const availableDates = Object.keys(state.records).sort().reverse();
  const currentRecord: DailyRecord =
    state.records[state.selectedDate] ?? state.records[availableDates[0]];

  const activeAvatarUrl =
    state.account.photoSource === 'custom' && state.account.customPhotoUrl
      ? state.account.customPhotoUrl
      : state.account.googlePhotoUrl;

  const triggerMidnightSummary = useCallback(() => {
    const rec = state.records[state.selectedDate] ?? state.records[availableDates[0]];
    if (!rec) return;
    const stepPct = Math.round((rec.steps / Math.max(1, state.targets.steps)) * 100);
    pushToast(
      'Ringkasan Aktivitas 00:00',
      `${formatNumberID(rec.steps)} langkah (${stepPct}%), ${rec.activeCalories} kcal, air ${formatNumberID(rec.waterMl)} ml, tidur ${formatDurationHM(rec.sleep.durationMinutes)}.`,
      'midnight',
    );
  }, [state.records, state.selectedDate, state.targets.steps, availableDates, pushToast]);

  // Midnight 00:00 Auto Scheduler
  useEffect(() => {
    if (!state.notifications.midnightSummaryEnabled) return;
    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = nextMidnight.getTime() - now.getTime();
    const timer = window.setTimeout(() => {
      triggerMidnightSummary();
    }, msUntilMidnight);
    return () => window.clearTimeout(timer);
  }, [state.notifications.midnightSummaryEnabled, triggerMidnightSummary]);

  const markSyncedTimestamp = (prev: HealthState): HealthState['account'] => {
    if (!prev.account.isSignedIn || !prev.account.autoSync) return prev.account;
    return {
      ...prev.account,
      lastSyncedAt: `Tersinkron ${getNowHHMM()}`,
      syncStatus: 'synced',
    };
  };

  const updateCurrentRecord = (updater: (rec: DailyRecord) => DailyRecord) => {
    setState((prev) => {
      const key = prev.selectedDate;
      const existing = prev.records[key];
      if (!existing) return prev;
      return {
        ...prev,
        account: markSyncedTimestamp(prev),
        records: {
          ...prev.records,
          [key]: updater(existing),
        },
      };
    });
  };

  const setSelectedDate = (date: string) => {
    setState((prev) => ({ ...prev, selectedDate: date }));
  };

  const addSteps = (deltaSteps: number) => {
    if (state.driving.isDriving) {
      pushToast(
        'Mode Berkendara Aktif',
        'Penghitungan langkah dijeda otomatis agar getaran kendaraan tidak tercatat sebagai langkah.',
        'info',
      );
      return;
    }

    const prevSteps = currentRecord.steps;
    const nextSteps = Math.max(0, prevSteps + deltaSteps);

    updateCurrentRecord((rec) => {
      const strideKm = (state.profile.heightCm * 0.415) / 100000;
      const deltaKm = deltaSteps * strideKm;
      const deltaCal = Math.round(deltaSteps * 0.04);
      const deltaMove = Math.round(deltaSteps / 95);
      // Heart Pts hanya dihitung bila sensor detak jantung wearable terhubung
      const deltaPts = state.wearable.connected ? Math.max(0, Math.round(deltaSteps / 450)) : 0;
      const hour = new Date().getHours();
      const nextHourly = [...rec.hourlyActivity];
      nextHourly[hour] = Math.min(
        100,
        Math.max(4, (nextHourly[hour] ?? 10) + Math.round(deltaSteps / 45)),
      );

      return {
        ...rec,
        steps: Math.max(0, rec.steps + deltaSteps),
        distanceKm: Number(Math.max(0, rec.distanceKm + deltaKm).toFixed(2)),
        activeCalories: Math.max(0, rec.activeCalories + deltaCal),
        moveMinutes: Math.max(0, rec.moveMinutes + deltaMove),
        heartPts: Math.max(0, rec.heartPts + deltaPts),
        hourlyActivity: nextHourly,
      };
    });

    const goalKey = `steps_${state.selectedDate}`;
    if (
      state.notifications.goalAlertsEnabled &&
      prevSteps < state.targets.steps &&
      nextSteps >= state.targets.steps &&
      !notifiedGoalsRef.current.has(goalKey)
    ) {
      notifiedGoalsRef.current.add(goalKey);
      pushToast(
        'Target Langkah Tercapai',
        `Selamat! Kamu telah mencapai ${formatNumberID(nextSteps)} langkah hari ini.`,
        'goal',
      );
    }
  };

  const addWater = (ml: number) => {
    const prevWater = currentRecord.waterMl;
    const nextWater = Math.max(0, prevWater + ml);

    updateCurrentRecord((rec) => ({
      ...rec,
      waterMl: Math.max(0, rec.waterMl + ml),
    }));

    const goalKey = `water_${state.selectedDate}`;
    if (
      state.notifications.goalAlertsEnabled &&
      prevWater < state.targets.waterMl &&
      nextWater >= state.targets.waterMl &&
      !notifiedGoalsRef.current.has(goalKey)
    ) {
      notifiedGoalsRef.current.add(goalKey);
      pushToast(
        'Target Hidrasi Tercapai',
        `Asupan air harianmu mencapai ${formatNumberID(nextWater)} ml. Tubuh terhidrasi optimal.`,
        'goal',
      );
    }
  };

  const updateSleep = (sleep: SleepLog) => {
    updateCurrentRecord((rec) => ({ ...rec, sleep }));
    if (state.notifications.goalAlertsEnabled && sleep.durationMinutes >= state.targets.sleepHours * 60) {
      pushToast(
        'Target Tidur Tercapai',
        `Durasi tidur ${formatDurationHM(sleep.durationMinutes)} dengan skor ${sleep.qualityScore}/100.`,
        'goal',
      );
    }
  };

  const addMeal = (meal: Omit<MealEntry, 'id'>) => {
    const newMeal: MealEntry = { ...meal, id: `meal_${Date.now()}` };
    updateCurrentRecord((rec) => ({
      ...rec,
      meals: [newMeal, ...rec.meals],
    }));
  };

  const removeMeal = (id: string) => {
    updateCurrentRecord((rec) => ({
      ...rec,
      meals: rec.meals.filter((m) => m.id !== id),
    }));
  };

  const addWorkout = (workout: Omit<WorkoutEntry, 'id'>) => {
    const newWorkout: WorkoutEntry = { ...workout, id: `wk_${Date.now()}` };
    const hour = new Date().getHours();
    updateCurrentRecord((rec) => {
      const nextHourly = [...rec.hourlyActivity];
      nextHourly[hour] = Math.min(100, (nextHourly[hour] ?? 15) + 35);
      return {
        ...rec,
        workouts: [newWorkout, ...rec.workouts],
        activeCalories: rec.activeCalories + workout.caloriesBurned,
        heartPts: rec.heartPts + workout.heartPts,
        moveMinutes: rec.moveMinutes + workout.durationMinutes,
        distanceKm: Number((rec.distanceKm + (workout.distanceKm ?? 0)).toFixed(2)),
        hourlyActivity: nextHourly,
      };
    });
    if (state.notifications.goalAlertsEnabled) {
      pushToast(
        'Sesi Olahraga Tersimpan',
        `${workout.type} ${workout.durationMinutes} menit • ${workout.caloriesBurned} kcal terbakar.`,
        'goal',
      );
    }
  };

  const removeWorkout = (id: string) => {
    updateCurrentRecord((rec) => ({
      ...rec,
      workouts: rec.workouts.filter((w) => w.id !== id),
    }));
  };

  const updateVitals = (vitals: Partial<VitalEntry>) => {
    updateCurrentRecord((rec) => ({
      ...rec,
      vitals: { ...rec.vitals, ...vitals },
    }));
  };

  const toggleHabit = (habitId: string) => {
    const wasDone = currentRecord.completedHabits.includes(habitId);
    const nextCount = wasDone
      ? currentRecord.completedHabits.length - 1
      : currentRecord.completedHabits.length + 1;

    setState((prev) => {
      const rec = prev.records[prev.selectedDate];
      if (!rec) return prev;
      const done = rec.completedHabits.includes(habitId);
      const nextCompleted = done
        ? rec.completedHabits.filter((id) => id !== habitId)
        : [...rec.completedHabits, habitId];
      const nextHabits = prev.habits.map((h) =>
        h.id === habitId ? { ...h, streak: Math.max(0, h.streak + (done ? -1 : 1)) } : h,
      );
      return {
        ...prev,
        account: markSyncedTimestamp(prev),
        habits: nextHabits,
        records: {
          ...prev.records,
          [prev.selectedDate]: { ...rec, completedHabits: nextCompleted },
        },
      };
    });

    if (state.notifications.goalAlertsEnabled && !wasDone && nextCount === state.habits.length) {
      pushToast(
        'Semua Kebiasaan Selesai',
        'Luar biasa! Seluruh kebiasaan sehat harianmu hari ini telah tuntas.',
        'goal',
      );
    }
  };

  const updateTargets = (targets: Partial<DailyTargets>) => {
    setState((prev) => ({
      ...prev,
      account: markSyncedTimestamp(prev),
      targets: { ...prev.targets, ...targets },
    }));
  };

  const updateProfile = (profile: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      account: markSyncedTimestamp(prev),
      profile: { ...prev.profile, ...profile },
    }));
  };

  const logBodyMeasurement = (
    weightKg: number,
    heightCm: number,
    waistCm?: number,
    note?: string,
  ) => {
    setState((prev) => {
      const entry = {
        id: `wh_${Date.now()}`,
        date: prev.selectedDate,
        weightKg,
        heightCm,
        waistCm,
        note,
      };
      return {
        ...prev,
        account: markSyncedTimestamp(prev),
        profile: {
          ...prev.profile,
          weightKg,
          heightCm,
          waistCm: waistCm ?? prev.profile.waistCm,
        },
        weightHistory: [...prev.weightHistory, entry],
      };
    });

    if (state.notifications.goalAlertsEnabled && weightKg <= state.targets.targetWeightKg) {
      pushToast(
        'Target Berat Badan Tercapai',
        `Berat badanmu kini ${formatNumberID(weightKg, 1)} kg sesuai target idealmu.`,
        'goal',
      );
    }
  };

  const deleteWeightLog = (id: string) => {
    setState((prev) => ({
      ...prev,
      account: markSyncedTimestamp(prev),
      weightHistory: prev.weightHistory.filter((w) => w.id !== id),
    }));
  };

  const signInWithGoogle = (emailInput?: string, nameInput?: string, photoUrl?: string) => {
    const email = (emailInput?.trim() || 'pengguna@gmail.com').toLowerCase();
    const displayName = nameInput?.trim() || state.profile.name || 'Pengguna Google';
    const initials = displayName
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const googlePhotoUrl = photoUrl || makeGoogleAvatarSvg(initials || 'G');
    const hhmm = getNowHHMM();

    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, name: displayName },
      account: {
        ...prev.account,
        isSignedIn: true,
        email,
        displayName,
        googlePhotoUrl,
        photoSource: prev.account.customPhotoUrl ? prev.account.photoSource : 'google',
        autoSync: true,
        lastSyncedAt: `Tersinkron ${hhmm}`,
        syncStatus: 'synced',
      },
    }));

    pushToast(
      'Terhubung dengan Google',
      `Backup otomatis aktif untuk ${email}. Data tersinkronisasi aman.`,
      'sync',
    );
  };

  const signOutGoogle = () => {
    setState((prev) => ({
      ...prev,
      account: {
        ...prev.account,
        isSignedIn: false,
        email: '',
        googlePhotoUrl: null,
        lastSyncedAt: null,
        syncStatus: 'idle',
      },
    }));
    pushToast('Keluar dari Akun Google', 'Sinkronisasi otomatis dijeda hingga kamu masuk kembali.', 'info');
  };

  const syncNowWithGoogle = () => {
    if (!state.account.isSignedIn) return;
    const hhmm = getNowHHMM();
    setState((prev) => ({
      ...prev,
      account: { ...prev.account, lastSyncedAt: `Tersinkron ${hhmm}`, syncStatus: 'synced' },
    }));
    pushToast('Sinkronisasi Selesai', `Data kesehatan dicadangkan ke Google (${hhmm}).`, 'sync');
  };

  const setCustomAvatar = (dataUrl: string) => {
    setState((prev) => ({
      ...prev,
      account: { ...prev.account, customPhotoUrl: dataUrl, photoSource: 'custom' },
    }));
    pushToast('Foto Profil Diperbarui', 'Foto profil kustom berhasil diterapkan.', 'info');
  };

  const useGoogleAvatar = () => {
    setState((prev) => ({
      ...prev,
      account: { ...prev.account, photoSource: 'google' },
    }));
    pushToast('Foto Profil Google Aktif', 'Foto profil kini mengikuti akun Google kamu.', 'info');
  };

  const updateNotificationSettings = (patch: Partial<NotificationSettings>) => {
    setState((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, ...patch },
    }));
  };

  const requestBrowserNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      pushToast('Notifikasi Browser', 'Perangkat ini tidak mendukung notifikasi sistem.', 'info');
      return;
    }
    const perm = await Notification.requestPermission();
    updateNotificationSettings({ browserPermission: perm });
    if (perm === 'granted') {
      pushToast('Notifikasi Aktif', 'Pengingat target & ringkasan 00:00 siap dikirim.', 'goal');
    }
  };

  // --- WEARABLE CONNECTION (Web Bluetooth + Simulated Pairing) ---
  const connectBluetoothWearable = async () => {
    const nav = navigator as Navigator & {
      bluetooth?: {
        requestDevice: (opts: { filters?: Array<{ services: string[] }>; optionalServices?: string[] }) => Promise<{
          name?: string;
        }>;
      };
    };

    if (!nav.bluetooth) {
      pushToast(
        'Bluetooth Web Tidak Tersedia',
        'Browser ini belum mendukung Web Bluetooth. Gunakan koneksi cepat perangkat di bawah.',
        'info',
      );
      return;
    }

    try {
      const device = await nav.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }],
        optionalServices: ['battery_service'],
      });
      const deviceName = device.name || 'Wearable Bluetooth';
      setState((prev) => ({
        ...prev,
        wearable: {
          connected: true,
          deviceName,
          deviceType: 'Smartwatch',
          connectionMode: 'bluetooth',
          batteryPercent: 88,
          liveHr: prev.records[prev.selectedDate]?.vitals.currentHr ?? 72,
          lastSyncedAt: getNowHHMM(),
          detectedPromptDevice: null,
        },
      }));
      pushToast('Wearable Terhubung', `${deviceName} tersambung via Bluetooth untuk detak jantung & aktivitas.`, 'sync');
    } catch {
      pushToast('Pencarian Dibatalkan', 'Tidak ada perangkat Bluetooth yang dipilih.', 'info');
    }
  };

  const connectSimulatedWearable = (deviceName: string, deviceType: WearableState['deviceType']) => {
    const hhmm = getNowHHMM();
    setState((prev) => ({
      ...prev,
      wearable: {
        connected: true,
        deviceName,
        deviceType,
        connectionMode: 'simulated',
        batteryPercent: 84,
        liveHr: 71,
        lastSyncedAt: hhmm,
        detectedPromptDevice: null,
      },
    }));
    pushToast('Wearable Terhubung', `${deviceName} aktif menyinkronkan langkah, detak jantung, & tidur.`, 'sync');
  };

  const dismissDetectedWearable = () => {
    setState((prev) => ({
      ...prev,
      wearable: { ...prev.wearable, detectedPromptDevice: null },
    }));
  };

  const disconnectWearable = () => {
    setState((prev) => ({
      ...prev,
      wearable: {
        ...prev.wearable,
        connected: false,
        deviceName: '',
        connectionMode: null,
        lastSyncedAt: null,
      },
    }));
    pushToast('Wearable Diputus', 'Koneksi perangkat wearable telah dihentikan.', 'info');
  };

  const syncWearableNow = () => {
    if (!state.wearable.connected) return;
    const hhmm = getNowHHMM();
    setState((prev) => ({
      ...prev,
      wearable: { ...prev.wearable, lastSyncedAt: hhmm },
    }));
    pushToast('Sinkronisasi Wearable', `Data dari ${state.wearable.deviceName} diperbarui (${hhmm}).`, 'sync');
  };

  // --- DRIVING MODE + AUTO SPEED DETECTION ---
  const setDrivingAutoDetect = (enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      driving: { ...prev.driving, autoDetectEnabled: enabled },
    }));
  };

  const finishDrivingSession = (prev: HealthState, avgSpeed: number, autoDetected: boolean): HealthState => {
    const endTime = getNowHHMM();
    const startTime = prev.driving.startedAt ?? endTime;
    const durationMinutes = Math.max(5, Math.round(Math.random() * 18 + 8));
    const distanceKm = Number(((avgSpeed * durationMinutes) / 60).toFixed(1));
    const newSession = {
      id: `drv_${Date.now()}`,
      date: prev.selectedDate,
      startTime,
      endTime,
      durationMinutes,
      avgSpeedKmh: Math.max(25, Math.round(avgSpeed)),
      distanceKm,
      autoDetected,
    };
    return {
      ...prev,
      driving: {
        ...prev.driving,
        isDriving: false,
        currentSpeedKmh: 0,
        startedAt: null,
        sessions: [newSession, ...prev.driving.sessions],
      },
    };
  };

  const toggleDrivingModeManual = () => {
    if (state.driving.isDriving) {
      setState((prev) => finishDrivingSession(prev, prev.driving.currentSpeedKmh || 36, false));
      pushToast('Mode Berkendara Selesai', 'Perjalanan dicatat ke Jurnal. Penghitung langkah aktif kembali.', 'info');
    } else {
      setState((prev) => ({
        ...prev,
        driving: {
          ...prev.driving,
          isDriving: true,
          currentSpeedKmh: 40,
          startedAt: getNowHHMM(),
        },
      }));
      pushToast('Mode Berkendara Aktif', 'Penghitung langkah dijeda otomatis selama berkendara.', 'info');
    }
  };

  const simulateDrivingSpeed = (speedKmh: number) => {
    if (speedKmh >= 20 && state.driving.autoDetectEnabled && !state.driving.isDriving) {
      setState((prev) => ({
        ...prev,
        driving: {
          ...prev.driving,
          isDriving: true,
          currentSpeedKmh: speedKmh,
          startedAt: getNowHHMM(),
        },
      }));
      pushToast(
        'Berkendara Terdeteksi Otomatis',
        `Kecepatan ${speedKmh} km/jam terdeteksi. Mode Berkendara aktif & langkah dijeda.`,
        'info',
      );
    } else if (speedKmh < 10 && state.driving.isDriving) {
      setState((prev) => finishDrivingSession(prev, prev.driving.currentSpeedKmh || 42, true));
      pushToast(
        'Kendaraan Berhenti',
        'Mode Berkendara berakhir otomatis dan perjalanan tersimpan di Jurnal.',
        'goal',
      );
    } else {
      setState((prev) => ({
        ...prev,
        driving: { ...prev.driving, currentSpeedKmh: speedKmh },
      }));
    }
  };

  const startGpsDrivingSensor = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      pushToast('Sensor GPS Tidak Tersedia', 'Gunakan simulasi kecepatan untuk menguji deteksi otomatis.', 'info');
      return;
    }
    if (gpsWatchIdRef.current !== null) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      gpsWatchIdRef.current = null;
      setState((prev) => ({ ...prev, driving: { ...prev.driving, sensorActive: false } }));
      pushToast('Sensor GPS Dijeda', 'Pemantauan kecepatan berkendara dihentikan.', 'info');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const mps = pos.coords.speed ?? 0;
        const kmh = Math.max(0, Math.round(mps * 3.6));
        simulateDrivingSpeed(kmh);
      },
      () => {
        pushToast('Izin Lokasi Diperlukan', 'Aktifkan GPS atau gunakan simulasi kecepatan di bawah.', 'info');
      },
      { enableHighAccuracy: true, maximumAge: 3000 },
    );
    gpsWatchIdRef.current = watchId;
    setState((prev) => ({ ...prev, driving: { ...prev.driving, sensorActive: true } }));
    pushToast('Sensor Kecepatan Aktif', 'XiteFit memantau kecepatan GPS (> 20 km/jam = Mode Berkendara).', 'sync');
  };

  // --- CYCLE TRACKING ---
  const updateCycle = (patch: Partial<CycleTrackingState>) => {
    setState((prev) => ({
      ...prev,
      account: markSyncedTimestamp(prev),
      cycle: { ...prev.cycle, ...patch },
    }));
  };

  // --- JOURNAL NOTES ---
  const addJournalNote = (note: Omit<JournalNote, 'id' | 'date' | 'time'>) => {
    const newNote: JournalNote = {
      ...note,
      id: `jn_${Date.now()}`,
      date: state.selectedDate,
      time: getNowHHMM(),
    };
    setState((prev) => ({
      ...prev,
      account: markSyncedTimestamp(prev),
      journalNotes: [newNote, ...prev.journalNotes],
    }));
    pushToast('Jurnal Tersimpan', `"${note.title}" berhasil ditambahkan ke Jurnal harian.`, 'info');
  };

  const removeJournalNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      journalNotes: prev.journalNotes.filter((n) => n.id !== id),
    }));
  };

  const resetDemoData = () => {
    notifiedGoalsRef.current.clear();
    setState(createInitialState());
    pushToast('Data Direset', 'Data demo XiteFit dikembalikan ke pengaturan awal.', 'info');
  };

  return (
    <HealthContext.Provider
      value={{
        state,
        currentRecord,
        availableDates,
        activeAvatarUrl,
        toasts,
        dismissToast,
        pushToast,
        setSelectedDate,
        addSteps,
        addWater,
        updateSleep,
        addMeal,
        removeMeal,
        addWorkout,
        removeWorkout,
        updateVitals,
        toggleHabit,
        updateTargets,
        updateProfile,
        logBodyMeasurement,
        deleteWeightLog,
        signInWithGoogle,
        signOutGoogle,
        syncNowWithGoogle,
        setCustomAvatar,
        useGoogleAvatar,
        updateNotificationSettings,
        requestBrowserNotificationPermission,
        triggerMidnightSummary,
        connectBluetoothWearable,
        connectSimulatedWearable,
        disconnectWearable,
        syncWearableNow,
        dismissDetectedWearable,
        setDrivingAutoDetect,
        toggleDrivingModeManual,
        simulateDrivingSpeed,
        startGpsDrivingSensor,
        updateCycle,
        addJournalNote,
        removeJournalNote,
        resetDemoData,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
};

export function useHealth(): HealthContextValue {
  const ctx = useContext(HealthContext);
  if (!ctx) throw new Error('useHealth must be used inside HealthProvider');
  return ctx;
}
