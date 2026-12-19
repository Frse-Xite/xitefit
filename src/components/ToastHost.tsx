import React from 'react';
import { Bell, CheckCircle2, Cloud, Moon, X } from 'lucide-react';
import { useHealth } from '../store/healthStore';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useHealth();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast-card">
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              background: 'rgba(96, 165, 250, 0.18)',
              border: '1px solid rgba(147, 197, 253, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: '#7dd3fc',
            }}
          >
            {t.kind === 'goal' && <CheckCircle2 size={18} />}
            {t.kind === 'midnight' && <Moon size={18} />}
            {t.kind === 'sync' && <Cloud size={18} />}
            {t.kind === 'info' && <Bell size={18} />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: '0.86rem', color: '#f8fafc' }}>{t.title}</span>
              <span className="muted-text tabular">{t.timestamp}</span>
            </div>
            <p className="subtle-label" style={{ margin: '3px 0 0', lineHeight: 1.45 }}>
              {t.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Tutup notifikasi"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(203, 213, 225, 0.65)',
              cursor: 'pointer',
              padding: 2,
            }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
};
