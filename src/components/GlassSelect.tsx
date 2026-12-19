import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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

interface MenuPos {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

export const GlassSelect: React.FC<GlassSelectProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPos | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const computePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = 12;
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const estimatedHeight = Math.min(220, options.length * 40 + 12);

    const openUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    if (openUp) {
      setMenuPos({
        left: rect.left,
        width: rect.width,
        bottom: window.innerHeight - rect.top + 6,
        maxHeight: Math.max(120, Math.min(220, spaceAbove - 6)),
      });
    } else {
      setMenuPos({
        left: rect.left,
        width: rect.width,
        top: rect.bottom + 6,
        maxHeight: Math.max(120, Math.min(220, spaceBelow - 6)),
      });
    }
  };

  useEffect(() => {
    if (!open) return;
    computePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleScrollOrResize = (e: Event) => {
      // Allow scrolling inside the dropdown menu itself
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      computePosition();
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open, options.length]);

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <button
        ref={triggerRef}
        type="button"
        className="glass-input"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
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

      {open &&
        menuPos &&
        createPortal(
          <div
            ref={menuRef}
            className="glass-card"
            style={{
              position: 'fixed',
              left: menuPos.left,
              width: menuPos.width,
              ...(menuPos.top !== undefined ? { top: menuPos.top } : {}),
              ...(menuPos.bottom !== undefined ? { bottom: menuPos.bottom } : {}),
              maxHeight: menuPos.maxHeight,
              overflowY: 'auto',
              padding: 5,
              borderRadius: 16,
              background: 'linear-gradient(160deg, rgba(20, 30, 64, 0.98), rgba(9, 15, 34, 0.99))',
              borderColor: 'rgba(147, 197, 253, 0.34)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.72), inset 0 1px 1px rgba(255,255,255,0.22)',
              zIndex: 200,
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
                    background: active ? 'rgba(96, 165, 250, 0.22)' : 'transparent',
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
          </div>,
          document.body,
        )}
    </div>
  );
};
