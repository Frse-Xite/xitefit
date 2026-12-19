import React, { useRef, useState } from 'react';
import {
  Scale,
  Trash2,
  Heart,
  Calculator,
  Plus,
  Camera,
  CheckCircle2,
  Settings,
  X,
  RefreshCw,
  Download,
} from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { APP_VERSION, ActivityLevel, Gender } from '../types/health';
import {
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
import { GlassSelect } from '../components/GlassSelect';

interface ProfilViewProps {
  onOpenModal: (modal: ModalType) => void;
}

export const ProfilView: React.FC<ProfilViewProps> = ({ onOpenModal }) => {
  const {
    state,
    updateProfile,
    logBodyMeasurement,
    deleteWeightLog,
    setCustomAvatar,
    updateNotificationSettings,
    setDrivingAutoDetect,
    updateCycle,
  } = useHealth();

  const { profile, weightHistory, notifications, wearable, driving, cycle } = state;

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quickWeight, setQuickWeight] = useState(String(profile.weightKg));
  const [quickHeight, setQuickHeight] = useState(String(profile.heightCm));

  // GitHub Release Auto-Update Checker state
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<{
    status: 'idle' | 'up-to-date' | 'available' | 'error';
    latestVersion?: string;
    releaseName?: string;
    apkUrl?: string;
    releasePageUrl?: string;
    message?: string;
  }>({ status: 'idle' });

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateInfo({ status: 'idle' });
    try {
      const res = await fetch('https://api.github.com/repos/Frse-Xite/xitefit/releases?per_page=5', {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error('HTTP error');
      const releases = (await res.json()) as Array<{
        tag_name: string;
        name: string;
        html_url: string;
        draft: boolean;
        assets: Array<{ name: string; browser_download_url: string }>;
      }>;
      const latest = releases.find((r) => !r.draft);
      if (!latest) {
        setUpdateInfo({
          status: 'up-to-date',
          latestVersion: APP_VERSION,
          releasePageUrl: 'https://github.com/Frse-Xite/xitefit/releases',
          message: `Aplikasi sudah versi terbaru (v${APP_VERSION}).`,
        });
        return;
      }
      const remoteVer = latest.tag_name.replace(/^v/i, '').trim();
      const apkAsset = latest.assets.find((a) => a.name.toLowerCase().endsWith('.apk'));
      if (remoteVer !== APP_VERSION) {
        setUpdateInfo({
          status: 'available',
          latestVersion: remoteVer,
          releaseName: latest.name || latest.tag_name,
          apkUrl: apkAsset?.browser_download_url || latest.html_url,
          releasePageUrl: latest.html_url,
          message: `Versi baru ${latest.name || latest.tag_name} tersedia di GitHub.`,
        });
      } else {
        setUpdateInfo({
          status: 'up-to-date',
          latestVersion: remoteVer,
          apkUrl: apkAsset?.browser_download_url,
          releasePageUrl: latest.html_url,
          message: `Aplikasi sudah versi terbaru (v${APP_VERSION}).`,
        });
      }
    } catch {
      setUpdateInfo({
        status: 'error',
        releasePageUrl: 'https://github.com/Frse-Xite/xitefit/releases',
        message: 'Gagal memeriksa update. Pastikan perangkat terhubung ke internet.',
      });
    } finally {
      setCheckingUpdate(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (w > 20 && h > 80) {
      logBodyMeasurement(w, h, 'Pembaruan profil');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Profile Hero + Settings Gear Icon on the Right */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="Foto profil"
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid rgba(147, 197, 253, 0.45)',
                  boxShadow: '0 0 20px rgba(96, 165, 250, 0.3)',
                }}
              />
            ) : (
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #38bdf8, #6366f1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  color: '#fff',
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
                width: 23,
                height: 23,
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
                fontSize: '1.1rem',
                fontWeight: 700,
                fontFamily: 'inherit',
                outline: 'none',
                padding: 0,
              }}
            />
            <div className="subtle-label tabular" style={{ marginTop: 2 }}>
              {profile.age} thn • {profile.heightCm} cm • {formatNumberID(profile.weightKg, 1)} kg
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 7, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="glass-pill"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                onClick={() => fileInputRef.current?.click()}
              >
                Ganti Foto
              </button>
            </div>
          </div>

          {/* Settings Gear Button on the Right */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Buka Pengaturan"
            title="Pengaturan"
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              border: '1px solid rgba(255,255,255,0.16)',
              background: 'rgba(255,255,255,0.07)',
              color: '#e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Settings size={19} />
          </button>
        </div>
      </div>

      {/* 1. Berat & Tinggi Badan (Tanpa BMI & tanpa lingkar pinggang) */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Scale size={18} color="#93c5fd" />
            <h2 className="section-title">Berat & Tinggi Badan</h2>
          </div>
          <span className="muted-text tabular">
            Ideal: {ideal.min}–{ideal.max} kg
          </span>
        </div>

        <form onSubmit={handleQuickBodySave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="muted-text">Berat Badan (kg)</span>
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
              <span className="muted-text">Tinggi Badan (cm)</span>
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
              <Plus size={15} /> Catatan
            </button>
          </div>
        </form>
      </div>

      {/* 2. Kalkulator Kesehatan */}
      <div className="glass-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Calculator size={17} color="#93c5fd" />
          <h2 className="section-title">Kalkulator Kesehatan</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="glass-subpanel" style={{ padding: 12 }}>
            <div className="muted-text">Kalori Istirahat</div>
            <div className="tabular" style={{ fontSize: '1.08rem', fontWeight: 700, color: '#f8fafc', marginTop: 3 }}>
              {formatNumberID(bmr)} kcal/hr
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: 12 }}>
            <div className="muted-text">Kebutuhan Kalori Harian</div>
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
              Rentang: {ideal.min}–{ideal.max} kg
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

      {/* 3. Riwayat Berat & Tinggi */}
      <div className="glass-card" style={{ padding: 18 }}>
        <h2 className="section-title" style={{ marginBottom: 10 }}>
          Riwayat Berat & Tinggi
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...weightHistory].reverse().map((w) => (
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
                  {formatNumberID(w.weightKg, 1)} kg • {w.heightCm} cm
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
          ))}
        </div>
      </div>

      {/* Footer: Open Source • XiteHub Developer */}
      <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>XiteFit v{APP_VERSION}</div>
        <div className="muted-text" style={{ marginTop: 2 }}>Open Source (MIT) • XiteHub Developer</div>
      </div>

      {/* SETTINGS MODAL (Opened from Gear Icon) */}
      {settingsOpen && (
        <div
          className="glass-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
        >
          <div className="glass-modal" role="dialog" aria-modal="true" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Settings size={18} color="#93c5fd" />
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Pengaturan</h3>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Tutup Pengaturan"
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

            {/* Notifikasi & Target */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="subtle-label" style={{ fontWeight: 700 }}>Notifikasi & Ringkasan 00:00</div>
              <label className="glass-subpanel" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Notifikasi Target Tercapai</div>
                  <div className="muted-text">Langkah, air, tidur & kebiasaan</div>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.goalAlertsEnabled}
                  onChange={(e) => updateNotificationSettings({ goalAlertsEnabled: e.target.checked })}
                  style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
                />
              </label>

              <label className="glass-subpanel" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Ringkasan Otomatis Jam 00:00</div>
                  <div className="muted-text">Laporan aktivitas harian tengah malam</div>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.midnightSummaryEnabled}
                  onChange={(e) => updateNotificationSettings({ midnightSummaryEnabled: e.target.checked })}
                  style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
                />
              </label>
            </div>

            {/* Perangkat, Berkendara & Siklus */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="subtle-label" style={{ fontWeight: 700 }}>Perangkat, Berkendara & Siklus</div>
              <div className="glass-subpanel" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Perangkat Wearable</div>
                  <div className="muted-text">
                    {wearable.connected ? `${wearable.deviceName} • ${wearable.batteryPercent}%` : 'Belum terhubung'}
                  </div>
                </div>
                <button
                  type="button"
                  className="glass-pill"
                  style={{ fontSize: '0.72rem', padding: '5px 10px' }}
                  onClick={() => {
                    setSettingsOpen(false);
                    onOpenModal('wearable');
                  }}
                >
                  {wearable.connected ? 'Kelola' : 'Hubungkan'}
                </button>
              </div>

              <label className="glass-subpanel" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Deteksi Otomatis Berkendara</div>
                  <div className="muted-text">Jeda langkah otomatis ≥ 20 km/jam</div>
                </div>
                <input
                  type="checkbox"
                  checked={driving.autoDetectEnabled}
                  onChange={(e) => setDrivingAutoDetect(e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
                />
              </label>

              <label className="glass-subpanel" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Pelacak Siklus Lengkap</div>
                  <div className="muted-text">Tampilkan kartu siklus di Beranda</div>
                </div>
                <input
                  type="checkbox"
                  checked={cycle.enabled}
                  onChange={(e) => updateCycle({ enabled: e.target.checked })}
                  style={{ width: 18, height: 18, accentColor: '#60a5fa' }}
                />
              </label>
            </div>

            {/* Data Pribadi (with GlassSelect dropdowns) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div className="subtle-label" style={{ fontWeight: 700 }}>Data Pribadi</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="muted-text">Jenis Kelamin</span>
                  <GlassSelect
                    value={profile.gender}
                    onChange={(v) => updateProfile({ gender: v as Gender })}
                    options={[
                      { value: 'male', label: 'Laki-laki' },
                      { value: 'female', label: 'Perempuan' },
                    ]}
                    ariaLabel="Jenis Kelamin"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="muted-text">Tingkat Aktivitas</span>
                  <GlassSelect
                    value={profile.activityLevel}
                    onChange={(v) => updateProfile({ activityLevel: v as ActivityLevel })}
                    options={[
                      { value: 'sedentary', label: 'Jarang Olahraga' },
                      { value: 'light', label: 'Ringan (1–3x/mg)' },
                      { value: 'moderate', label: 'Sedang (3–5x/mg)' },
                      { value: 'active', label: 'Aktif (6–7x/mg)' },
                      { value: 'very_active', label: 'Sangat Aktif' },
                    ]}
                    ariaLabel="Tingkat Aktivitas"
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="muted-text">Gol. Darah</span>
                  <GlassSelect
                    value={profile.bloodType}
                    onChange={(v) => updateProfile({ bloodType: v })}
                    options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bt) => ({
                      value: bt,
                      label: bt,
                    }))}
                    ariaLabel="Golongan Darah"
                  />
                </div>
              </div>
            </div>

            {/* Pembaruan Aplikasi via GitHub Releases */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="subtle-label" style={{ fontWeight: 700 }}>Pembaruan Aplikasi</div>
              <div className="glass-subpanel" style={{ padding: '11px 12px', display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Versi Terpasang</div>
                    <div className="muted-text tabular">XiteFit v{APP_VERSION}</div>
                  </div>
                  <button
                    type="button"
                    className="glass-pill"
                    onClick={handleCheckUpdate}
                    disabled={checkingUpdate}
                    style={{ fontSize: '0.74rem', padding: '6px 12px' }}
                  >
                    <RefreshCw size={13} /> {checkingUpdate ? 'Memeriksa...' : 'Cek Update'}
                  </button>
                </div>

                {updateInfo.status !== 'idle' && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div className="subtle-label" style={{ lineHeight: 1.45 }}>
                      {updateInfo.message}
                    </div>
                    {updateInfo.status === 'available' && updateInfo.apkUrl && (
                      <a
                        href={updateInfo.apkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-btn"
                        style={{ textDecoration: 'none', width: '100%', padding: '9px 14px', fontSize: '0.82rem' }}
                      >
                        <Download size={15} /> Unduh Update APK ({updateInfo.latestVersion})
                      </a>
                    )}
                    {updateInfo.status === 'up-to-date' && updateInfo.releasePageUrl && (
                      <a
                        href={updateInfo.releasePageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="muted-text"
                        style={{ color: '#93c5fd', textDecoration: 'none' }}
                      >
                        Lihat semua rilis di GitHub ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
