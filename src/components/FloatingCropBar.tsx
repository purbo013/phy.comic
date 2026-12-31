import React from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { ComicPanel } from '../types/comic';
import { toolBtnStyle } from './TopToolbar';

interface FloatingCropBarProps {
  panel: ComicPanel;
  onChangeScale: (nextScale: number, recordHistory: boolean) => void;
  onReset: () => void;
}

export const FloatingCropBar: React.FC<FloatingCropBarProps> = ({
  panel,
  onChangeScale,
  onReset,
}) => {
  if (!panel.image) return null;
  const scale = panel.image.scale;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 18,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 12px',
        borderRadius: 999,
        background: 'rgba(24, 26, 32, 0.94)',
        border: '1px solid var(--accent)',
        boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
        fontSize: 12,
      }}
    >
      <span style={{ color: 'var(--accent)', fontWeight: 700 }}>Crop Foto:</span>
      <button
        onClick={() => onChangeScale(Math.max(0.2, +(scale - 0.15).toFixed(2)), true)}
        style={toolBtnStyle(false)}
        title="Perkecil Foto"
      >
        <ZoomOut size={13} />
      </button>
      <input
        type="range"
        min={20}
        max={600}
        value={Math.round(scale * 100)}
        onChange={(e) => onChangeScale(Number(e.target.value) / 100, false)}
        style={{ width: 120, accentColor: 'var(--accent)' }}
      />
      <button
        onClick={() => onChangeScale(Math.min(6, +(scale + 0.15).toFixed(2)), true)}
        style={toolBtnStyle(false)}
        title="Perbesar Foto"
      >
        <ZoomIn size={13} />
      </button>
      <span style={{ minWidth: 42, textAlign: 'center', fontWeight: 700 }}>
        {Math.round(scale * 100)}%
      </span>
      <button onClick={onReset} style={toolBtnStyle(false)} title="Reset posisi & ukuran foto">
        Reset
      </button>
    </div>
  );
};
