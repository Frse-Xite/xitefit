import React, { useRef, useState } from 'react';
import {
  Scale,
  RotateCcw,
  Trash2,
  Heart,
  Calculator,
  Plus,
  Camera,
  Cloud,
  RefreshCw,
  LogOut,
  Bell,
  Moon,
  CheckCircle2,
} from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { APP_VERSION, ActivityLevel, Gender } from '../types/health';
import {
  calculateBmi,
  calculateBmr,
  calculateBodyFatPercent,
  calculateIdealWeight,
  calculateMaxHeartRate,
  calculateRecommendedWaterMl,
  calculateTdee,
  formatDateLabel,
  formatNumberID,
} from '../utils/calculations';
import { ModalType } from '../components/HealthModals';

interface ProfilViewProps {
  onOpenModal: (modal: ModalType) => void;
}

export const ProfilView: React.FC<ProfilViewProps> = ({ onOpenModal }) => {
  const {
    state,
    activeAvatarUrl,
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
    setDrivingAutoDetect,
    updateCycle,
    resetDemoData,
  } = useHealth();

  const { profile, weightHistory, account, notifications, wearable, driving, cycle } = state;

  const [googleEmail, setGoogleEmail] = useState(account.email || 'raka.pratama@gmail.com');
  const [showGoogleForm, setShowGoogleForm] = useState(false);

  // Direct inline inputs for Weight & Height
  const [quickWeight, setQuickWeight] = useState(String(profile.weightKg));
  const [quickHeight, setQuickHeight] = useState(String(profile.heightCm));
  const [quickWaist, setQuickWaist] = useState(String(profile.waistCm));

  const fileInputRef = useRef<HTMLInputElement>(null);

  const bmi = calculateBmi(profile.weightKg, profile.heightCm);
  const bmr = calculateBmr(profile);
  const tdee = calculateTdee(profile);
  const ideal = calculateIdealWeight(profile.heightCm, profile.gender);
  const bodyFat = calculateBodyFatPercent(profile);
  const recWater = calculateRecommendedWaterMl(profile.weightKg);
  const maxHr = calculateMaxHeartRate(profile.age);

  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleQuickBodySave = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(quickWeight);
    const h = parseFloat(quickHeight);
    const ws = parseFloat(quickWaist);
    if (w > 20 && h > 80) {
      logBodyMeasurement(w, h, Number.isFinite(ws) ? ws : undefined, 'Pembaruan profil');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Profile Hero with Avatar Upload + Google Photo Sync */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {activeAvatarUrl ? (
              <img
                src={activeAvatarUrl}
                alt="Foto profil"
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid rgba(147, 197, 253, 0.45)',
                  boxShadow: '0 0 22px rgba(96, 165, 250, 0.32)',
                }}
              />
            ) : (
              <div
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #38bdf8, #6366f1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: '#fff',
                  boxShadow: '0 0 22px rgba(96, 165, 250, 0.32)',
                }}
              >
                {initials || 'XF'}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Ganti foto profil"
              title="Ganti foto profil"
              style={{
                position: 'absolute',
                right: -2,
                bottom: -2,
                width: 24,
                height: 24,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.35)',
                background: '#1e293b',
                color: '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Camera size={12} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              aria-label="Nama pengguna"
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: '#f8fafc',
                fontSize: '1.12rem',
                fontWeight: 700,
                fontFamily: 'inherit',
                outline: 'none',
                padding: 0,
              }}
            />
            <div className="subtle-label tabular" style={{ marginTop: 2 }}>
              {profile.age} thn • {profile.heightCm} cm • {formatNumberID(profile.weightKg, 1)} kg • Gol. {profile.bloodType}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="glass-pill"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                onClick={() => fileInputRef.current?.click()}
              >
                Ganti Foto
              </button>
              {account.isSignedIn && account.photoSource === 'custom' && (
                <button
                  type="button"
                  className="glass-pill"
                  style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                  onClick={useGoogleAvatar}
                >
                  Ikuti Foto Google
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Google Login & Auto Cloud Backup Card (Replaces Export/Import JSON) */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cloud size={18} color="#93c5fd" />
            <h2 className="section-title">Akun Google & Backup Otomatis</h2>
          </div>
          {account.isSignedIn && (
            <span className="glass-badge">{account.lastSyncedAt ?? 'Aktif'}</span>
          )}
        </div>

        {account.isSignedIn ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="glass-subpanel" style={{ padding: '11px 13px' }}>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{account.displayName}</div>
              <div className="muted-text">{account.email}</div>
              <div className="muted-text" style={{ marginTop: 4 }}>
                Backup otomatis ke cloud aktif setiap kali data kesehatan diperbarui.
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button type="button" className="glass-btn glass-btn-secondary" onClick={syncNowWithGoogle}>
                <RefreshCw size={14} /> Sinkron Sekarang
              </button>
              <button type="button" className="glass-btn glass-btn-secondary" onClick={signOutGoogle}>
                <LogOut size={14} /> Keluar
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p className="subtle-label" style={{ margin: 0, lineHeight: 1.5 }}>
              Masuk dengan akun Google untuk mencadangkan data kesehatan, riwayat berat badan, dan foto profil secara otomatis.
            </p>
            {showGoogleForm ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  signInWithGoogle(googleEmail, profile.name);
                  setShowGoogleForm(false);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <input
                  type="email"
                  className="glass-input"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="nama@gmail.com"
                  required
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="glass-btn" style={{ flex: 1 }}>
                    <CheckCircle2 size={15} /> Lanjutkan dengan Google
                  </button>
                  <button
                    type="button"
                    className="glass-btn glass-btn-secondary"
                    onClick={() => setShowGoogleForm(false)}
                  >
                    Batal
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                className="glass-btn"
                onClick={() => setShowGoogleForm(true)}
                style={{ width: '100%' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#f8fafc"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.49-1.71 4.38-5.27 4.38-3.17 0-5.76-2.63-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 4.21 14.68 3.3 12.17 3.3 7.21 3.3 3.2 7.31 3.2 12.27s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.37z"
                  />
                </svg>
                Masuk dengan Google
              </button>
            )}
          </div>
        )}
      </div>

      {/* Direct Input Berat Badan & Tinggi Badan + BMI */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Scale size={18} color="#93c5fd" />
            <h2 className="section-title">Berat & Tinggi Badan</h2>
          </div>
          <span className="glass-badge">
            BMI {bmi.bmi} • {bmi.category}
          </span>
        </div>

        {/* BMI Spectrum Bar */}
        <div
          style={{
            position: 'relative',
            height: 7,
            borderRadius: 999,
            background: 'linear-gradient(90deg, rgba(148,163,184,0.35) 0%, #60a5fa 45%, #818cf8 100%)',
            marginBottom: 14,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: -4,
              left: `${bmi.percentPosition}%`,
              transform: 'translateX(-50%)',
              width: 15,
              height: 15,
              borderRadius: '50%',
              background: '#f8fafc',
              boxShadow: '0 0 10px rgba(125,211,252,0.85)',
            }}
          />
        </div>

        <form onSubmit={handleQuickBodySave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="muted-text">Berat (kg)</span>
              <input
                type="number"
                step="0.1"
                min={25}
                max={250}
                className="glass-input tabular"
                value={quickWeight}
                onChange={(e) => setQuickWeight(e.target.value)}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="muted-text">Tinggi (cm)</span>
              <input
                type="number"
                step="0.5"
                min={100}
                max={230}
                className="glass-input tabular"
                value={quickHeight}
                onChange={(e) => setQuickHeight(e.target.value)}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="muted-text">Pinggang (cm)</span>
              <input
                type="number"
                step="0.5"
                min={45}
                max={180}
                className="glass-input tabular"
                value={quickWaist}
                onChange={(e) => setQuickWaist(e.target.value)}
              />
            </label>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="glass-btn" style={{ flex: 1 }}>
              <CheckCircle2 size={15} /> Simpan Pengukuran
            </button>
            <button
              type="button"
              className="glass-btn glass-btn-secondary"
              onClick={() => onOpenModal('body')}
              title="Tambah dengan catatan"
            >
              <Plus size={15} /> Detail
            </button>
          </div>
        </form>
      </div>

      {/* Complete Health Calculator */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Calculator size={17} color="#93c5fd" />
          <h2 className="section-title">Kalkulator Kesehatan Otomatis</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="glass-subpanel" style={{ padding: 12 }}>
            <div className="muted-text">BMR (Metabolisme Basal)</div>
            <div className="tabular" style={{ fontSize: '1.08rem', fontWeight: 700, color: '#f8fafc', marginTop: 3 }}>
              {formatNumberID(bmr)} kcal/hr
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: 12 }}>
            <div className="muted-text">TDEE (Kebutuhan Harian)</div>
            <div className="tabular" style={{ fontSize: '1.08rem', fontWeight: 700, color: '#f8fafc', marginTop: 3 }}>
              {formatNumberID(tdee)} kcal/hr
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: 12 }}>
            <div className="muted-text">Berat Badan Ideal</div>
            <div className="tabular" style={{ fontSize: '1.06rem', fontWeight: 700, color: '#f8fafc', marginTop: 3 }}>
              {ideal.ideal} kg
            </div>
            <div className="muted-text tabular">
              Sehat: {ideal.min}–{ideal.max} kg
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: 12 }}>
            <div className="muted-text">Est. Lemak Tubuh</div>
            <div className="tabular" style={{ fontSize: '1.08rem', fontWeight: 700, color: '#f8fafc', marginTop: 3 }}>
              {bodyFat}%
            </div>
            <div className="muted-text tabular">Air: {formatNumberID(recWater)} ml/hr</div>
          </div>
        </div>

        <div
          className="glass-subpanel"
          style={{
            marginTop: 10,
            padding: '10px 12px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Heart size={15} color="#93c5fd" />
            <span className="subtle-label">Detak Jantung Maksimal</span>
          </div>
          <div className="tabular" style={{ fontWeight: 700, color: '#e2e8f0', fontSize: '0.84rem' }}>
            {maxHr} bpm <span style={{ fontWeight: 500, opacity: 0.78 }}>(Bakar Lemak: {Math.round(maxHr * 0.6)}–{Math.round(maxHr * 0.75)})</span>
          </div>
        </div>
      </div>

      {/* Notification Settings + Midnight 00:00 Auto Summary */}
      <div className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 11 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={17} color="#93c5fd" />
          <h2 className="section-title">Notifikasi & Ringkasan 00:00</h2>
        </div>

        <label
          className="glass-subpanel"
          style={{
            padding: '11px 13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            cursor: 'pointer',
          }}
        >
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>Notifikasi Target Tercapai</div>
            <div className="muted-text">Muncul otomatis saat langkah, air, atau kebiasaan tuntas</div>
          </div>
          <input
            type="checkbox"
            checked={notifications.goalAlertsEnabled}
            onChange={(e) => updateNotificationSettings({ goalAlertsEnabled: e.target.checked })}
            style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
          />
        </label>

        <label
          className="glass-subpanel"
          style={{
            padding: '11px 13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            cursor: 'pointer',
          }}
        >
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>Ringkasan Otomatis Jam 00:00</div>
            <div className="muted-text">Laporan aktivitas harian otomatis setiap tengah malam</div>
          </div>
          <input
            type="checkbox"
            checked={notifications.midnightSummaryEnabled}
            onChange={(e) => updateNotificationSettings({ midnightSummaryEnabled: e.target.checked })}
            style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
          />
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            className="glass-btn glass-btn-secondary"
            onClick={triggerMidnightSummary}
            style={{ fontSize: '0.8rem', padding: '9px 10px' }}
          >
            <Moon size={14} /> Uji Ringkasan 00:00
          </button>
          <button
            type="button"
            className="glass-btn glass-btn-secondary"
            onClick={requestBrowserNotificationPermission}
            style={{ fontSize: '0.8rem', padding: '9px 10px' }}
          >
            <Bell size={14} />{' '}
            {notifications.browserPermission === 'granted' ? 'Izin Sistem Aktif' : 'Aktifkan Izin OS'}
          </button>
        </div>
      </div>

      {/* Wearable, Driving Mode & Cycle Toggles */}
      <div className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="section-title">Perangkat, Berkendara & Siklus</h2>

        <div
          className="glass-subpanel"
          style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}
        >
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>Perangkat Wearable</div>
            <div className="muted-text">
              {wearable.connected ? `${wearable.deviceName} • ${wearable.batteryPercent}%` : 'Belum terhubung (Bluetooth BLE / Cepat)'}
            </div>
          </div>
          <button
            type="button"
            className="glass-pill"
            style={{ fontSize: '0.73rem', padding: '5px 11px' }}
            onClick={() => onOpenModal('wearable')}
          >
            {wearable.connected ? 'Kelola' : 'Hubungkan'}
          </button>
        </div>

        <label
          className="glass-subpanel"
          style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, cursor: 'pointer' }}
        >
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>Deteksi Otomatis Mode Berkendara</div>
            <div className="muted-text">Jeda penghitung langkah otomatis saat kecepatan ≥ 20 km/jam</div>
          </div>
          <input
            type="checkbox"
            checked={driving.autoDetectEnabled}
            onChange={(e) => setDrivingAutoDetect(e.target.checked)}
            style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
          />
        </label>

        <label
          className="glass-subpanel"
          style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, cursor: 'pointer' }}
        >
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>Tampilkan Pelacak Siklus Lengkap</div>
            <div className="muted-text">Prediksi fase siklus, masa subur & gejala di Beranda</div>
          </div>
          <input
            type="checkbox"
            checked={cycle.enabled}
            onChange={(e) => updateCycle({ enabled: e.target.checked })}
            style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
          />
        </label>
      </div>

      {/* Edit Personal Data */}
      <div className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="section-title">Data Pribadi</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span className="muted-text">Usia (tahun)</span>
            <input
              type="number"
              min={10}
              max={100}
              className="glass-input"
              value={profile.age}
              onChange={(e) => updateProfile({ age: Math.max(10, Number(e.target.value) || 20) })}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span className="muted-text">Jenis Kelamin</span>
            <select
              className="glass-select"
              value={profile.gender}
              onChange={(e) => updateProfile({ gender: e.target.value as Gender })}
            >
              <option value="male">Laki-laki</option>
              <option value="female">Perempuan</option>
            </select>
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span className="muted-text">Tingkat Aktivitas</span>
            <select
              className="glass-select"
              value={profile.activityLevel}
              onChange={(e) => updateProfile({ activityLevel: e.target.value as ActivityLevel })}
            >
              <option value="sedentary">Jarang Olahraga</option>
              <option value="light">Ringan (1–3x/mg)</option>
              <option value="moderate">Sedang (3–5x/mg)</option>
              <option value="active">Aktif (6–7x/mg)</option>
              <option value="very_active">Sangat Aktif</option>
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span className="muted-text">Gol. Darah</span>
            <select
              className="glass-select"
              value={profile.bloodType}
              onChange={(e) => updateProfile({ bloodType: e.target.value })}
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bt) => (
                <option key={bt} value={bt}>
                  {bt}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Weight History Log */}
      <div className="glass-card" style={{ padding: 18 }}>
        <h2 className="section-title" style={{ marginBottom: 10 }}>
          Riwayat Berat & Tinggi
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...weightHistory].reverse().map((w) => {
            const b = calculateBmi(w.weightKg, w.heightCm);
            return (
              <div
                key={w.id}
                className="glass-subpanel"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                }}
              >
                <div>
                  <div className="tabular" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {formatNumberID(w.weightKg, 1)} kg • {w.heightCm} cm{' '}
                    <span className="subtle-label">(BMI {b.bmi})</span>
                  </div>
                  <div className="muted-text">
                    {formatDateLabel(w.date)} {w.note ? `• ${w.note}` : ''}
                  </div>
                </div>
                {weightHistory.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteWeightLog(w.id)}
                    aria-label="Hapus riwayat"
                    style={{ background: 'transparent', border: 'none', color: 'rgba(203,213,225,0.6)', cursor: 'pointer' }}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* App Version & Reset */}
      <div className="glass-card" style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>XiteFit v{APP_VERSION}</div>
          <div className="muted-text">Build Android & PWA • Glassmorphism UI</div>
        </div>
        <button
          type="button"
          className="glass-pill"
          onClick={resetDemoData}
          style={{ fontSize: '0.75rem' }}
        >
          <RotateCcw size={13} /> Reset Demo
        </button>
      </div>
    </div>
  );
};
