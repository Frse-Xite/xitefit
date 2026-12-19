import { ActivityLevel, Gender, UserProfile } from '../types/health';

export interface BmiResult {
  bmi: number;
  category: 'Kurus' | 'Normal' | 'Berlebih' | 'Obesitas';
  percentPosition: number;
}

export function calculateBmi(weightKg: number, heightCm: number): BmiResult {
  const heightM = Math.max(heightCm, 50) / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  let category: BmiResult['category'] = 'Normal';
  if (bmi < 18.5) category = 'Kurus';
  else if (bmi < 25) category = 'Normal';
  else if (bmi < 30) category = 'Berlebih';
  else category = 'Obesitas';

  const percentPosition = Math.min(100, Math.max(0, ((bmi - 14) / 24) * 100));
  return { bmi, category, percentPosition };
}

export function calculateBmr(profile: UserProfile): number {
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  return Math.round(profile.gender === 'male' ? base + 5 : base - 161);
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateTdee(profile: UserProfile): number {
  return Math.round(calculateBmr(profile) * ACTIVITY_MULTIPLIERS[profile.activityLevel]);
}

export function calculateIdealWeight(heightCm: number, gender: Gender): {
  ideal: number;
  min: number;
  max: number;
} {
  const heightM = heightCm / 100;
  const min = Number((18.5 * heightM * heightM).toFixed(1));
  const max = Number((24.9 * heightM * heightM).toFixed(1));
  const inchesOver5Ft = Math.max(0, heightCm / 2.54 - 60);
  const ideal = Number(((gender === 'male' ? 50 : 45.5) + 2.3 * inchesOver5Ft).toFixed(1));
  return { ideal, min, max };
}

export function calculateBodyFatPercent(profile: UserProfile): number {
  const { bmi } = calculateBmi(profile.weightKg, profile.heightCm);
  const sexFactor = profile.gender === 'male' ? 1 : 0;
  const bf = 1.2 * bmi + 0.23 * profile.age - 10.8 * sexFactor - 5.4;
  return Number(Math.max(5, Math.min(55, bf)).toFixed(1));
}

export function calculateRecommendedWaterMl(weightKg: number): number {
  return Math.round((weightKg * 35) / 50) * 50;
}

export function calculateMaxHeartRate(age: number): number {
  return Math.max(120, 220 - age);
}

export function formatNumberID(value: number, decimals = 0): string {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDurationHM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}j`;
  return `${h}j ${m}m`;
}

export function getDateKey(daysOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDateLabel(dateKey: string): string {
  const today = getDateKey(0);
  const yesterday = getDateKey(-1);
  if (dateKey === today) return 'Hari Ini';
  if (dateKey === yesterday) return 'Kemarin';
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

export function getShortDayName(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('id-ID', { weekday: 'short' }).slice(0, 3);
}
