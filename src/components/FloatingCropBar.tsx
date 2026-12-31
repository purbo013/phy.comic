import React from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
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
        padding: '6px 12px',
        borderRadius: 999,
        background: 'rgba(20, 23, 30, 0.88)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(245, 158, 11, 0.55)',
        boxShadow: '0 12px 32px rgba(0,0,0,0.6)',
        fontSize: 12,
      }}
    >
      <span style={{ color: 'var(--accent)', fontWeight: 700, paddingLeft: 2 }}>
        Crop Foto
      </span>
      <button
        onClick={() => onChangeScale(Math.max(0.2, +(scale - 0.15).toFixed(2)), true)}
        style={{ ...toolBtnStyle(false), height: 26, padding: '0 7px' }}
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
        style={{ width: 130 }}
      />
      <button
        onClick={() => onChangeScale(Math.min(6, +(scale + 0.15).toFixed(2)), true)}
        style={{ ...toolBtnStyle(false), height: 26, padding: '0 7px' }}
        title="Perbesar Foto"
      >
        <ZoomIn size={13} />
      </button>
      <span style={{ minWidth: 42, textAlign: 'center', fontWeight: 700, fontSize: 11.5 }}>
        {Math.round(scale * 100)}%
      </span>
      <button
        onClick={onReset}
        style={{ ...toolBtnStyle(false), height: 26, padding: '0 8px' }}
        title="Reset posisi & ukuran foto"
      >
        <RotateCcw size={12} /> Reset
      </button>
    </div>
  );
};
