import React from 'react';
import { Bell, Car, Bluetooth, Footprints, CheckCircle2 } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { APP_VERSION } from '../types/health';

export const PermissionOnboardingScreen: React.FC = () => {
  const { completeOnboarding } = useHealth();

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 18px',
        position: 'relative',
        zIndex: 5,
      }}
    >
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: 400,
          padding: '28px 22px',
          borderRadius: 30,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 28px rgba(96, 165, 250, 0.35)',
            }}
          >
            <svg viewBox="0 0 40 40" width="34" height="34" fill="none">
              <defs>
                <linearGradient id="obg1" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="55%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
                <linearGradient id="obg2" x1="36" y1="4" x2="4" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="55%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#c4b5fd" />
                </linearGradient>
              </defs>
              <path d="M9 9L31 31" stroke="url(#obg1)" strokeWidth="7.5" strokeLinecap="round" />
              <path d="M31 9L9 31" stroke="url(#obg2)" strokeWidth="7.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.42rem', fontWeight: 700 }}>Selamat Datang di XiteFit</h1>
            <p className="subtle-label" style={{ margin: '6px 0 0', lineHeight: 1.5 }}>
              Izinkan akses sensor berikut sekali di awal agar seluruh pencatatan berjalan otomatis di perangkatmu.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div className="glass-subpanel" style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', gap: 11 }}>
            <Footprints size={18} color="#93c5fd" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Sensor Gerakan</div>
              <div className="muted-text">Menghitung langkah & jurnal jalan harian secara otomatis</div>
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', gap: 11 }}>
            <Bell size={18} color="#93c5fd" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Notifikasi</div>
              <div className="muted-text">Pemberitahuan target tercapai & ringkasan jam 00:00</div>
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', gap: 11 }}>
            <Car size={18} color="#93c5fd" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Lokasi & Kecepatan</div>
              <div className="muted-text">Deteksi otomatis mode berkendara agar langkah tetap akurat</div>
            </div>
          </div>
          <div className="glass-subpanel" style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', gap: 11 }}>
            <Bluetooth size={18} color="#93c5fd" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Wearable Bluetooth</div>
              <div className="muted-text">Sinkronisasi detak jantung & Heart Pts dari smartwatch</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            className="glass-btn"
            onClick={() => completeOnboarding(true)}
            style={{ width: '100%' }}
          >
            <CheckCircle2 size={16} /> Izinkan & Mulai
          </button>
          <button
            type="button"
            className="glass-btn glass-btn-secondary"
            onClick={() => completeOnboarding(false)}
            style={{ width: '100%' }}
          >
            Nanti Saja
          </button>
        </div>

        <div className="muted-text" style={{ textAlign: 'center' }}>
          XiteFit v{APP_VERSION} • XiteHub Developer
        </div>
      </div>
    </div>
  );
};
