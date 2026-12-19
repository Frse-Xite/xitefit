import React from 'react';
import { Footprints, Plus } from 'lucide-react';
import { formatNumberID } from '../utils/calculations';

interface StepRingProps {
  steps: number;
  targetSteps: number;
  onOpenStepModal: () => void;
}

export const StepRing: React.FC<StepRingProps> = ({ steps, targetSteps, onOpenStepModal }) => {
  const size = 248;
  const strokeWidth = 13;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, steps / Math.max(1, targetSteps)));
  const percent = Math.floor((steps / Math.max(1, targetSteps)) * 100);
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '6px 0 20px',
        position: 'relative',
      }}
    >
      {/* Ambient glow behind ring */}
      <div
        style={{
          position: 'absolute',
          width: 230,
          height: 230,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(129, 140, 248, 0.12) 48%, transparent 72%)',
          filter: 'blur(18px)',
          pointerEvents: 'none',
        }}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={onOpenStepModal}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onOpenStepModal();
        }}
        title="Ketuk untuk catat langkah"
        style={{
          position: 'relative',
          width: size,
          height: size,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id="stepRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="45%" stopColor="#818cf8" />
              <stop offset="75%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle frosted inner disc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - 10}
            fill="rgba(18, 28, 58, 0.34)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />

          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth={strokeWidth}
          />

          {/* Progress Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#stepRingGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            filter="url(#ringGlow)"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{
              transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </svg>

        {/* Center Content */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <Footprints
            size={26}
            style={{
              color: '#38bdf8',
              marginBottom: 6,
              filter: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.65))',
            }}
          />
          <div
            className="tabular"
            style={{
              fontSize: '2.75rem',
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              color: '#ffffff',
              textShadow: '0 2px 18px rgba(96, 165, 250, 0.3)',
            }}
          >
            {formatNumberID(steps)}
          </div>
          <div
            style={{
              fontSize: '0.96rem',
              fontWeight: 500,
              color: 'rgba(226, 232, 240, 0.84)',
              marginTop: 4,
            }}
          >
            Langkah
          </div>
          <div
            className="tabular"
            style={{
              fontSize: '0.78rem',
              color: 'rgba(186, 200, 228, 0.68)',
              marginTop: 5,
            }}
          >
            {percent}% dari {formatNumberID(targetSteps)}
          </div>
          <span
            style={{
              marginTop: 8,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              fontSize: '0.68rem',
              color: '#7dd3fc',
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              padding: '2px 9px',
              borderRadius: 999,
            }}
          >
            <Plus size={11} /> Catat
          </span>
        </div>
      </div>
    </div>
  );
};
