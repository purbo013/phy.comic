import React from 'react';
import { FilterPreset } from '../../types/comic';

export const FONTS = [
  'Comic Neue',
  'Bangers',
  'Anton',
  'Permanent Marker',
  'Luckiest Guy',
  'Bungee',
  'Black Ops One',
  'Fredoka',
  'Rubik Bubbles',
  'Patrick Hand',
  'Creepster',
  'Inter',
];

export const FILTERS: Array<{ id: FilterPreset; label: string }> = [
  { id: 'none', label: 'Original' },
  { id: 'comic', label: 'Comic Ink' },
  { id: 'halftone', label: 'CMYK Halftone' },
  { id: 'posterize', label: 'Cel Posterize' },
  { id: 'mono', label: 'Manga B&W' },
  { id: 'vintage', label: 'Retro Vintage' },
];

export const EmptyHint: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      padding: 14,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.025)',
      border: '1px dashed var(--border)',
      fontSize: 12,
      color: 'var(--text-muted)',
      lineHeight: 1.55,
    }}
  >
    {text}
  </div>
);

export const Field: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <label style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
      {label}
    </label>
    {children}
  </div>
);

export const NumberField: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ label, value, onChange }) => (
  <Field label={label}>
    <input
      type="number"
      value={Math.round(value)}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      style={inputStyle}
    />
  </Field>
);

export const RangeField: React.FC<{
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (val: number) => void;
}> = ({ label, min, max, value, onChange }) => (
  <Field label={label}>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ width: '100%', accentColor: 'var(--accent)' }}
    />
  </Field>
);

export const SectionTitle: React.FC<{ title: string; icon?: React.ReactNode }> = ({
  title,
  icon,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 10.5,
      fontWeight: 700,
      letterSpacing: 0.6,
      color: 'var(--accent)',
      textTransform: 'uppercase',
      paddingTop: 10,
      marginTop: 2,
      borderTop: '1px solid var(--border-subtle)',
    }}
  >
    {icon}
    {title}
  </div>
);

export const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '6px 8px',
  borderRadius: 6,
  border: '1px solid var(--border)',
  background: 'var(--bg-panel-alt)',
  color: 'var(--text-main)',
  fontSize: 12,
};

export const colorInputStyle: React.CSSProperties = {
  width: '100%',
  height: 30,
  padding: 2,
  borderRadius: 6,
  border: '1px solid var(--border)',
  background: 'var(--bg-panel-alt)',
  cursor: 'pointer',
};

export const btnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '8px 10px',
  borderRadius: 6,
  border: 'none',
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: 12,
};

export const miniBtnStyle: React.CSSProperties = {
  background: 'var(--bg-panel-alt)',
  border: '1px solid var(--border)',
  color: 'var(--text-main)',
  borderRadius: 5,
  padding: '4px 6px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
};

export const toggleBtnStyle = (active: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '6px 0',
  borderRadius: 6,
  border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
  background: active ? 'rgba(245,158,11,0.18)' : 'var(--bg-panel-alt)',
  color: active ? 'var(--accent)' : 'var(--text-main)',
  cursor: 'pointer',
  fontSize: 12,
});

export const arrangeBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 5,
  padding: '6px 8px',
  borderRadius: 6,
  border: '1px solid var(--border)',
  background: 'var(--bg-panel-alt)',
  color: 'var(--text-main)',
  cursor: 'pointer',
  fontSize: 11.5,
  fontWeight: 600,
};

export const checkLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  cursor: 'pointer',
  fontSize: 12,
};
