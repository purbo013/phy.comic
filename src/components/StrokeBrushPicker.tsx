import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { BalloonStrokeStyle } from '../types/comic';

export interface StrokeBrushDef {
  id: BalloonStrokeStyle;
  label: string;
}

export const STROKE_BRUSHES: StrokeBrushDef[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'dashed', label: 'Dashed' },
  { id: 'dotted', label: 'Dotted' },
  { id: 'chalk', label: 'Chalk' },
  { id: 'charcoal', label: 'Charcoal' },
  { id: 'brush-heavy', label: 'Heavy Brush' },
  { id: 'sketch', label: 'Hand Ink' },
  { id: 'dry-brush', label: 'Dry Brush' },
  { id: 'splatter', label: 'Splatter' },
  { id: 'broken-ink', label: 'Broken Ink' },
  { id: 'marker', label: 'Comic Marker' },
];

function BrushPreviewSvg({ id }: { id: BalloonStrokeStyle }) {
  return (
    <svg viewBox="0 0 180 18" style={{ width: '100%', height: 16, display: 'block' }}>
      {id === 'solid' && (
        <line x1="6" y1="9" x2="174" y2="9" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      )}
      {id === 'dashed' && (
        <line x1="6" y1="9" x2="174" y2="9" stroke="currentColor" strokeWidth="3.2" strokeDasharray="10 7" />
      )}
      {id === 'dotted' && (
        <line x1="6" y1="9" x2="174" y2="9" stroke="currentColor" strokeWidth="3.4" strokeDasharray="3 7" strokeLinecap="round" />
      )}
      {id === 'chalk' && (
        <g stroke="currentColor" fill="currentColor">
          <path d="M6 9 Q 30 7, 56 10 T 112 8 T 174 9" fill="none" strokeWidth="4.2" strokeDasharray="6 1.5 3 1" />
          <path d="M8 10 Q 45 12, 90 8 T 172 10" fill="none" strokeWidth="2.2" opacity="0.7" strokeDasharray="2 3" />
        </g>
      )}
      {id === 'charcoal' && (
        <g stroke="currentColor" fill="none">
          <path d="M6 9 L 25 8 L 48 10 L 76 8 L 105 10 L 140 8 L 174 9" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M10 11 L 60 7 L 120 11 L 170 8" strokeWidth="2" strokeDasharray="4 2" opacity="0.75" />
        </g>
      )}
      {id === 'brush-heavy' && (
        <g stroke="currentColor" fill="none">
          <path d="M6 9 C 40 7, 80 11, 120 8 S 155 10, 174 9" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M8 7 C 50 10, 110 7, 170 11" strokeWidth="2" opacity="0.6" />
        </g>
      )}
      {id === 'sketch' && (
        <g stroke="currentColor" fill="none">
          <path d="M6 10 Q 38 6, 72 10 T 136 8 T 174 10" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M8 8 Q 48 12, 92 7 T 172 9" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </g>
      )}
      {id === 'dry-brush' && (
        <g stroke="currentColor" fill="none">
          <line x1="6" y1="6.5" x2="174" y2="7" strokeWidth="1.6" strokeDasharray="28 3 16 2" />
          <line x1="8" y1="9.2" x2="172" y2="9" strokeWidth="2.3" strokeDasharray="40 2 22 4" />
          <line x1="12" y1="11.8" x2="168" y2="11.5" strokeWidth="1.2" strokeDasharray="14 5 20 3" opacity="0.8" />
        </g>
      )}
      {id === 'splatter' && (
        <g fill="currentColor" stroke="currentColor">
          <line x1="8" y1="9" x2="172" y2="9" strokeWidth="1.3" strokeDasharray="2 3 5 2" opacity="0.7" />
          {Array.from({ length: 34 }).map((_, i) => (
            <circle
              key={i}
              cx={8 + i * 5}
              cy={9 + Math.sin(i * 3.7) * 3.6}
              r={0.9 + (i % 3) * 0.55}
            />
          ))}
        </g>
      )}
      {id === 'broken-ink' && (
        <g stroke="currentColor" fill="none">
          <line x1="6" y1="9" x2="174" y2="9" strokeWidth="3" strokeDasharray="3 6 10 8 2 5 7 9" strokeLinecap="round" />
        </g>
      )}
      {id === 'marker' && (
        <path
          d="M6 10.5 Q 90 7.5, 174 8.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="butt"
        />
      )}
    </svg>
  );
}

interface StrokeBrushPickerProps {
  value: BalloonStrokeStyle;
  onChange: (val: BalloonStrokeStyle) => void;
}

export const StrokeBrushPicker: React.FC<StrokeBrushPickerProps> = ({
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '6px 8px',
          borderRadius: 6,
          border: '1px solid var(--border)',
          background: 'var(--bg-panel-alt)',
          color: 'var(--text-main)',
          cursor: 'pointer',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <BrushPreviewSvg id={value} />
        </div>
        <ChevronDown size={14} style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 'calc(100% + 4px)',
            zIndex: 50,
            background: '#f8fafc',
            color: '#0f172a',
            borderRadius: 7,
            border: '1px solid #cbd5e1',
            boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
            padding: 4,
            maxHeight: 290,
            overflowY: 'auto',
          }}
        >
          {STROKE_BRUSHES.map((brush) => {
            const active = brush.id === value;
            return (
              <button
                key={brush.id}
                type="button"
                title={brush.label}
                onClick={() => {
                  onChange(brush.id);
                  setOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 8px',
                  border: 'none',
                  borderRadius: 5,
                  background: active ? '#bae6fd' : 'transparent',
                  color: '#0f172a',
                  cursor: 'pointer',
                }}
              >
                <span style={{ width: 14, display: 'inline-flex', justifyContent: 'center' }}>
                  {active && <Check size={13} color="#0369a1" />}
                </span>
                <div style={{ flex: 1 }}>
                  <BrushPreviewSvg id={brush.id} />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
