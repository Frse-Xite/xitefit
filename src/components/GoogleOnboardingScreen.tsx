import React, { useState } from 'react';
import { Bell, Car, Bluetooth, ShieldCheck, CheckCircle2, ChevronRight } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { APP_VERSION } from '../types/health';

interface GoogleUserPayload {
  email: string;
  name: string;
  picture?: string;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (resp: { access_token?: string; error?: string }) => void;
          }) => { requestAccessToken: () => void };
        };
      };
    };
  }
}

const QUICK_GOOGLE_ACCOUNTS: GoogleUserPayload[] = [
  { name: 'Pengguna XiteFit', email: 'pengguna@gmail.com' },
  { name: 'Akun Pribadi', email: 'personal.fit@gmail.com' },
];

export const GoogleOnboardingScreen: React.FC = () => {
  const { signInWithGoogle, requestBrowserNotificationPermission } = useHealth();
  const [step, setStep] = useState<'login' | 'permissions'>('login');
  const [showAccountPicker, setShowAccountPicker] = useState(false);
  const [pendingUser, setPendingUser] = useState<GoogleUserPayload | null>(null);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();

  const handleGoogleLoginClick = () => {
    // Use real Google Identity Services OAuth when VITE_GOOGLE_CLIENT_ID is configured
    if (clientId && window.google?.accounts?.oauth2) {
      setLoadingGoogle(true);
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (resp) => {
          setLoadingGoogle(false);
          if (!resp.access_token) return;
          try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${resp.access_token}` },
            });
            const info = (await res.json()) as { email?: string; name?: string; picture?: string };
            setPendingUser({
              email: info.email || 'user@gmail.com',
              name: info.name || 'Pengguna Google',
              picture: info.picture,
            });
            setStep('permissions');
          } catch {
            setShowAccountPicker(true);
          }
        },
      });
      tokenClient.requestAccessToken();
      return;
    }

    // Fallback: Google Account Picker sheet (no manual text form)
    setShowAccountPicker(true);
  };

  const handlePickAccount = (acc: GoogleUserPayload) => {
    setPendingUser(acc);
    setShowAccountPicker(false);
    setStep('permissions');
  };

  const handleGrantPermissionsAndEnter = async () => {
    // Request Notification permission upfront
    try {
      await requestBrowserNotificationPermission();
    } catch {
      // ignore
    }

    // Request Geolocation permission upfront for Driving Mode auto-detection
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {},
        () => {},
        { timeout: 3000 },
      );
    }

    if (pendingUser) {
      signInWithGoogle(pendingUser.email, pendingUser.name, pendingUser.picture);
    }
  };

  const handleSkipPermissions = () => {
    if (pendingUser) {
      signInWithGoogle(pendingUser.email, pendingUser.name, pendingUser.picture);
    }
  };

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
        {step === 'login' ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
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
                <h1 style={{ margin: 0, fontSize: '1.48rem', fontWeight: 700 }}>XiteFit</h1>
                <p className="subtle-label" style={{ margin: '6px 0 0', lineHeight: 1.55 }}>
                  Aplikasi kesehatan open source dengan pelacakan aktivitas, tidur, wearable, dan mode berkendara otomatis.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="glass-btn"
              onClick={handleGoogleLoginClick}
              disabled={loadingGoogle}
              style={{ width: '100%', padding: '13px 18px', fontSize: '0.92rem' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#f8fafc"
                  d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.49-1.71 4.38-5.27 4.38-3.17 0-5.76-2.63-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 4.21 14.68 3.3 12.17 3.3 7.21 3.3 3.2 7.31 3.2 12.27s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.37z"
                />
              </svg>
              {loadingGoogle ? 'Menghubungkan ke Google...' : 'Lanjutkan dengan Google'}
            </button>

            <div
              className="muted-text"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                textAlign: 'center',
              }}
            >
              <ShieldCheck size={14} color="#93c5fd" />
              <span>XiteFit v{APP_VERSION} • Open Source • XiteHub Developer</span>
            </div>
          </>
        ) : (
          <>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Izin Perangkat</h2>
              <p className="subtle-label" style={{ margin: '5px 0 0', lineHeight: 1.5 }}>
                Izinkan akses berikut sekali di awal agar seluruh fitur XiteFit berjalan otomatis.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div className="glass-subpanel" style={{ padding: '12px 13px', display: 'flex', alignItems: 'center', gap: 11 }}>
                <Bell size={18} color="#93c5fd" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>Notifikasi</div>
                  <div className="muted-text">Pengingat target tercapai & ringkasan otomatis jam 00:00</div>
                </div>
              </div>
              <div className="glass-subpanel" style={{ padding: '12px 13px', display: 'flex', alignItems: 'center', gap: 11 }}>
                <Car size={18} color="#93c5fd" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>Lokasi & Kecepatan</div>
                  <div className="muted-text">Deteksi otomatis mode berkendara & jarak tempuh</div>
                </div>
              </div>
              <div className="glass-subpanel" style={{ padding: '12px 13px', display: 'flex', alignItems: 'center', gap: 11 }}>
                <Bluetooth size={18} color="#93c5fd" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>Perangkat Wearable</div>
                  <div className="muted-text">Deteksi smartwatch untuk sensor detak jantung & Heart Pts</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button type="button" className="glass-btn" onClick={handleGrantPermissionsAndEnter} style={{ width: '100%' }}>
                <CheckCircle2 size={16} /> Izinkan & Mulai
              </button>
              <button
                type="button"
                className="glass-btn glass-btn-secondary"
                onClick={handleSkipPermissions}
                style={{ width: '100%' }}
              >
                Nanti Saja
              </button>
            </div>
          </>
        )}
      </div>

      {/* Google Account Picker Modal */}
      {showAccountPicker && (
        <div
          className="glass-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAccountPicker(false);
          }}
        >
          <div className="glass-modal" role="dialog" aria-modal="true" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Pilih Akun Google</h3>
              <p className="muted-text" style={{ margin: '4px 0 0' }}>
                Untuk melanjutkan ke XiteFit
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {QUICK_GOOGLE_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handlePickAccount(acc)}
                  className="glass-subpanel"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    color: '#f8fafc',
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #38bdf8, #6366f1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.86rem',
                      }}
                    >
                      {acc.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{acc.name}</div>
                      <div className="muted-text">{acc.email}</div>
                    </div>
                  </div>
                  <ChevronRight size={16} color="#93c5fd" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
