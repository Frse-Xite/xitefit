import React, { useState } from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { APP_VERSION } from '../types/health';

export const GoogleOnboardingScreen: React.FC = () => {
  const { signInWithGoogle } = useHealth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const cleanName =
      name.trim() ||
      email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    signInWithGoogle(email.trim(), cleanName);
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
        {/* Logo */}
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
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Selamat Datang di XiteFit</h1>
            <p className="subtle-label" style={{ margin: '6px 0 0', lineHeight: 1.5 }}>
              Masuk dengan akun Google untuk mulai memantau aktivitas, tidur, detak jantung, dan kesehatanmu secara otomatis.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span className="muted-text">Nama Lengkap</span>
            <input
              type="text"
              className="glass-input"
              placeholder="Masukkan nama kamu"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span className="muted-text">Email Google</span>
            <input
              type="email"
              className="glass-input"
              placeholder="nama@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="glass-btn" style={{ width: '100%', marginTop: 6 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#f8fafc"
                d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.49-1.71 4.38-5.27 4.38-3.17 0-5.76-2.63-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 4.21 14.68 3.3 12.17 3.3 7.21 3.3 3.2 7.31 3.2 12.27s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.37z"
              />
            </svg>
            Masuk dengan Google <ArrowRight size={15} />
          </button>
        </form>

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
          <span>XiteFit v{APP_VERSION} • XiteHub Developer</span>
        </div>
      </div>
    </div>
  );
};
