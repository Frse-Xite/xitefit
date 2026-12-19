import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface GlassOption {
  value: string;
  label: string;
}

interface GlassSelectProps {
  value: string;
  options: GlassOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
}

export const GlassSelect: React.FC<GlassSelectProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const toggleOpen = () => {
    if (!open && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setOpenUp(window.innerHeight - rect.bottom < 230);
    }
    setOpen((v) => !v);
  };

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%' }}>
      <button
        type="button"
        className="glass-input"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={toggleOpen}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          cursor: 'pointer',
          textAlign: 'left',
          background: 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(10,17,40,0.62))',
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {current?.label ?? value}
        </span>
        <ChevronDown
          size={15}
          style={{
            color: '#93c5fd',
            flexShrink: 0,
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
            left: 0,
            right: 0,
            ...(openUp ? { bottom: 'calc(100% + 6px)' } : { top: 'calc(100% + 6px)' }),
            padding: 5,
            borderRadius: 16,
            maxHeight: 200,
            overflowY: 'auto',
            background: 'linear-gradient(160deg, rgba(22, 32, 68, 0.97), rgba(10, 16, 36, 0.98))',
            borderColor: 'rgba(147, 197, 253, 0.28)',
            zIndex: 75,
          }}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '9px 11px',
                  borderRadius: 11,
                  border: 'none',
                  background: active ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
                  color: active ? '#e0f2fe' : '#e2e8f0',
                  fontFamily: 'inherit',
                  fontSize: '0.86rem',
                  fontWeight: active ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{opt.label}</span>
                {active && <Check size={14} color="#7dd3fc" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
