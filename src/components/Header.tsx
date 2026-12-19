import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, Check } from 'lucide-react';
import { useHealth } from '../store/healthStore';
import { formatDateLabel } from '../utils/calculations';

interface HeaderProps {
  showDatePicker?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ showDatePicker = false }) => {
  const { state, availableDates, setSelectedDate } = useHealth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '18px',
        position: 'relative',
        zIndex: 25,
      }}
    >
      {/* XiteFit Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            width: 34,
            height: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            filter: 'drop-shadow(0 0 12px rgba(96, 165, 250, 0.55))',
          }}
        >
          <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
            <defs>
              <linearGradient id="xiteGrad1" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="55%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <linearGradient id="xiteGrad2" x1="36" y1="4" x2="4" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#c4b5fd" />
              </linearGradient>
            </defs>
            <path d="M9 9L31 31" stroke="url(#xiteGrad1)" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M31 9L9 31" stroke="url(#xiteGrad2)" strokeWidth="7.5" strokeLinecap="round" />
          </svg>
        </div>
        <span
          style={{
            fontSize: '1.42rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: '#f8fafc',
          }}
        >
          XiteFit
        </span>
      </div>

      {/* Date Picker Pill — only shown in Statistik tab */}
      {showDatePicker && (
      <div ref={menuRef} style={{ position: 'relative' }}>
        <button
          type="button"
          className="glass-pill"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Pilih tanggal"
        >
          <Calendar size={15} style={{ color: '#cbd5e1' }} />
          <span>{formatDateLabel(state.selectedDate)}</span>
          <ChevronDown
            size={15}
            style={{
              color: '#94a3b8',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          />
        </button>

        {open && (
          <div
            className="glass-card"
            style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 8px)',
              width: 176,
              padding: 6,
              borderRadius: 18,
              background: 'linear-gradient(160deg, rgba(24, 34, 72, 0.95), rgba(11, 17, 38, 0.96))',
              zIndex: 50,
            }}
          >
            {availableDates.map((d) => {
              const active = d === state.selectedDate;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setSelectedDate(d);
                    setOpen(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 12px',
                    borderRadius: 12,
                    border: 'none',
                    background: active ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
                    color: active ? '#7dd3fc' : '#e2e8f0',
                    fontFamily: 'inherit',
                    fontSize: '0.84rem',
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>{formatDateLabel(d)}</span>
                  {active && <Check size={14} />}
                </button>
              );
            })}
          </div>
        )}
      </div>
      )}
    </header>
  );
};
