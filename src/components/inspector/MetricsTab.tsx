import React from 'react';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
} from 'lucide-react';
import {
  ComicPanel,
  LetteringSFX,
  SelectionTarget,
  SpeechBalloon,
} from '../../types/comic';
import {
  arrangeBtnStyle,
  btnStyle,
  EmptyHint,
  NumberField,
  RangeField,
  SectionTitle,
} from './InspectorControls';

interface MetricsTabProps {
  selection: SelectionTarget;
  selectedPanel?: ComicPanel;
  selectedBalloon?: SpeechBalloon;
  selectedSfx?: LetteringSFX;
  updatePanel: (patch: Partial<ComicPanel>) => void;
  updateBalloon: (patch: Partial<SpeechBalloon>) => void;
  updateSfx: (patch: Partial<LetteringSFX>) => void;
  onSplitPanel: (dir: 'v' | 'h') => void;
  onReorderSelected: (dir: 'front' | 'forward' | 'backward' | 'back') => void;
}

export const MetricsTab: React.FC<MetricsTabProps> = ({
  selection,
  selectedPanel,
  selectedBalloon,
  selectedSfx,
  updatePanel,
  updateBalloon,
  updateSfx,
  onSplitPanel,
  onReorderSelected,
}) => {
  if (!selection) {
    return (
      <EmptyHint text="Pilih elemen di kanvas untuk mengatur posisi (X/Y), ukuran (W/H), rotasi, dan urutan layer." />
    );
  }

  return (
    <>
      <SectionTitle title="Posisi & Ukuran" />
      {selectedPanel && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <NumberField label="X" value={selectedPanel.x} onChange={(v) => updatePanel({ x: v })} />
            <NumberField label="Y" value={selectedPanel.y} onChange={(v) => updatePanel({ y: v })} />
            <NumberField label="Width" value={selectedPanel.width} onChange={(v) => updatePanel({ width: Math.max(40, v) })} />
            <NumberField label="Height" value={selectedPanel.height} onChange={(v) => updatePanel({ height: Math.max(40, v) })} />
          </div>
          <RangeField
            label={`Rotasi (${selectedPanel.rotation ?? 0}°)`}
            min={-45}
            max={45}
            value={selectedPanel.rotation ?? 0}
            onChange={(v) => updatePanel({ rotation: v })}
          />
          <RangeField
            label={`Kemiringan / Slant (${selectedPanel.skewX ?? 0}°)`}
            min={-20}
            max={20}
            value={selectedPanel.skewX ?? 0}
            onChange={(v) => updatePanel({ skewX: v })}
          />
          <RangeField
            label={`Sudut Lengkung (${selectedPanel.cornerRadius}px)`}
            min={0}
            max={50}
            value={selectedPanel.cornerRadius}
            onChange={(v) => updatePanel({ cornerRadius: v })}
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => onSplitPanel('v')} style={{ ...arrangeBtnStyle, flex: 1 }}>
              Bagi 2 Kiri-Kanan
            </button>
            <button onClick={() => onSplitPanel('h')} style={{ ...arrangeBtnStyle, flex: 1 }}>
              Bagi 2 Atas-Bawah
            </button>
          </div>
        </>
      )}

      {selectedBalloon && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <NumberField label="X" value={selectedBalloon.x} onChange={(v) => updateBalloon({ x: v })} />
            <NumberField label="Y" value={selectedBalloon.y} onChange={(v) => updateBalloon({ y: v })} />
            <NumberField label="Width" value={selectedBalloon.width} onChange={(v) => updateBalloon({ width: Math.max(50, v) })} />
            <NumberField label="Height" value={selectedBalloon.height} onChange={(v) => updateBalloon({ height: Math.max(36, v) })} />
          </div>
          <RangeField
            label={`Rotasi (${selectedBalloon.rotation ?? 0}°)`}
            min={-180}
            max={180}
            value={selectedBalloon.rotation ?? 0}
            onChange={(v) => updateBalloon({ rotation: v })}
          />
        </>
      )}

      {selectedSfx && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <NumberField label="X" value={selectedSfx.x} onChange={(v) => updateSfx({ x: v })} />
            <NumberField label="Y" value={selectedSfx.y} onChange={(v) => updateSfx({ y: v })} />
          </div>
          <RangeField
            label={`Rotasi (${selectedSfx.rotation}°)`}
            min={-180}
            max={180}
            value={selectedSfx.rotation}
            onChange={(v) => updateSfx({ rotation: v })}
          />
          <RangeField
            label={`Skew (${selectedSfx.skewX}°)`}
            min={-35}
            max={35}
            value={selectedSfx.skewX}
            onChange={(v) => updateSfx({ skewX: v })}
          />
          {selectedSfx.warp && (
            <button
              onClick={() => updateSfx({ warp: undefined })}
              style={{
                ...btnStyle,
                background: 'var(--bg-panel-alt)',
                color: 'var(--accent)',
                border: '1px solid var(--border)',
              }}
            >
              Reset Tarik Sudut (Warp)
            </button>
          )}
        </>
      )}

      <SectionTitle title="Urutan Layer (Arrange)" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <button onClick={() => onReorderSelected('front')} style={arrangeBtnStyle}>
          <ArrowUpToLine size={13} /> Paling Depan
        </button>
        <button onClick={() => onReorderSelected('forward')} style={arrangeBtnStyle}>
          <ArrowUp size={13} /> Maju 1
        </button>
        <button onClick={() => onReorderSelected('backward')} style={arrangeBtnStyle}>
          <ArrowDown size={13} /> Mundur 1
        </button>
        <button onClick={() => onReorderSelected('back')} style={arrangeBtnStyle}>
          <ArrowDownToLine size={13} /> Paling Belakang
        </button>
      </div>
    </>
  );
};
