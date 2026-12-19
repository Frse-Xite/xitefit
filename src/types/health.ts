export const APP_VERSION = '1.0.0-beta.2';

export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type TabId = 'beranda' | 'statistik' | 'target' | 'profil';

export interface NotificationSettings {
  goalAlertsEnabled: boolean;
  midnightSummaryEnabled: boolean;
  browserPermission: NotificationPermission | 'unsupported';
}

export interface WearableState {
  connected: boolean;
  deviceName: string;
  deviceType: 'Smartwatch' | 'Smartband' | 'HR Strap';
  connectionMode: 'bluetooth' | 'simulated' | null;
  batteryPercent: number;
  liveHr: number;
  lastSyncedAt: string | null;
  detectedPromptDevice: string | null;
}

export interface DrivingSession {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  avgSpeedKmh: number;
  distanceKm: number;
  autoDetected: boolean;
}

export interface DrivingModeState {
  autoDetectEnabled: boolean;
  isDriving: boolean;
  currentSpeedKmh: number;
  startedAt: string | null;
  sensorActive: boolean;
  sessions: DrivingSession[];
}

export interface CycleTrackingState {
  enabled: boolean;
  lastPeriodStart: string;
  cycleLengthDays: number;
  periodLengthDays: number;
  symptoms: string[];
  flowLevel: 'Ringan' | 'Sedang' | 'Deras' | 'Tidak Ada';
  note: string;
}

export interface AppToast {
  id: string;
  title: string;
  message: string;
  kind: 'goal' | 'midnight' | 'sync' | 'info';
  timestamp: string;
}

export interface UserProfile {
  name: string;
  avatarUrl: string | null;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  waistCm: number;
  neckCm: number;
  activityLevel: ActivityLevel;
  bloodType: string;
}

export interface DailyTargets {
  steps: number;
  activeCalories: number;
  intakeCalories: number;
  waterMl: number;
  sleepHours: number;
  heartPts: number;
  moveMinutes: number;
  targetWeightKg: number;
}

export interface SleepLog {
  bedTime: string;
  wakeTime: string;
  durationMinutes: number;
  deepMinutes: number;
  remMinutes: number;
  lightMinutes: number;
  awakeMinutes: number;
  qualityScore: number;
  note?: string;
}

export interface MealEntry {
  id: string;
  name: string;
  category: 'Sarapan' | 'Makan Siang' | 'Makan Malam' | 'Camilan';
  calories: number;
  carbsG: number;
  proteinG: number;
  fatG: number;
  time: string;
}

export interface WorkoutEntry {
  id: string;
  type: 'Lari' | 'Jalan Cepat' | 'Bersepeda' | 'Renang' | 'HIIT' | 'Yoga' | 'Angkat Beban';
  durationMinutes: number;
  caloriesBurned: number;
  heartPts: number;
  distanceKm?: number;
  time: string;
}

export interface VitalEntry {
  restingHr: number;
  currentHr: number;
  spo2: number;
  stressLevel: number;
  systolic: number;
  diastolic: number;
  mood: 'Sangat Baik' | 'Baik' | 'Biasa' | 'Lelah' | 'Stres';
}

export interface DailyRecord {
  date: string;
  steps: number;
  activeCalories: number;
  distanceKm: number;
  heartPts: number;
  moveMinutes: number;
  hourlyActivity: number[];
  waterMl: number;
  sleep: SleepLog;
  meals: MealEntry[];
  workouts: WorkoutEntry[];
  vitals: VitalEntry;
  completedHabits: string[];
}

export interface WeightLog {
  id: string;
  date: string;
  weightKg: number;
  heightCm: number;
  waistCm?: number;
  note?: string;
}

export interface HabitItem {
  id: string;
  title: string;
  iconName: 'droplets' | 'footprints' | 'activity' | 'moon' | 'utensils';
  targetText: string;
  streak: number;
}

export interface HealthState {
  onboardingDone: boolean;
  motionSensorActive: boolean;
  profile: UserProfile;
  targets: DailyTargets;
  records: Record<string, DailyRecord>;
  weightHistory: WeightLog[];
  habits: HabitItem[];
  selectedDate: string;
  notifications: NotificationSettings;
  wearable: WearableState;
  driving: DrivingModeState;
  cycle: CycleTrackingState;
}
