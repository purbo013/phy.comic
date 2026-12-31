import React from 'react';
import {
  ComicPanel,
  FillType,
  LetteringSFX,
  LineJoinStyle,
  PanelShape,
  SelectionTarget,
  ShadowStyle,
  SpeechBalloon,
} from '../../types/comic';
import { getDefaultPanelPoints } from '../../utils/renderPage';
import { StrokeBrushPicker } from '../StrokeBrushPicker';
import {
  arrangeBtnStyle,
  checkLabelStyle,
  colorInputStyle,
  EmptyHint,
  Field,
  inputStyle,
  RangeField,
  SectionTitle,
} from './InspectorControls';

interface GraphicTabProps {
  selection: SelectionTarget;
  selectedPanel?: ComicPanel;
  selectedBalloon?: SpeechBalloon;
  selectedSfx?: LetteringSFX;
  activeShadow: ShadowStyle;
  setShadow: (patch: Partial<ShadowStyle>) => void;
  updatePanel: (patch: Partial<ComicPanel>) => void;
  updateBalloon: (patch: Partial<SpeechBalloon>) => void;
  updateSfx: (patch: Partial<LetteringSFX>) => void;
}

export const GraphicTab: React.FC<GraphicTabProps> = ({
  selection,
  selectedPanel,
  selectedBalloon,
  selectedSfx,
  activeShadow,
  setShadow,
  updatePanel,
  updateBalloon,
  updateSfx,
}) => {
  if (!selection) {
    return (
      <EmptyHint text="Pilih Panel, Balon, atau SFX di kanvas untuk mengatur Fill, Stroke, Shadow, dan Opacity — atau buka tab Foto/Hal untuk mengatur halaman." />
    );
  }

  const handleAddPolygonVertex = () => {
    if (!selectedPanel) return;
    const pts = getDefaultPanelPoints(selectedPanel);
    let bestIdx = 0;
    let bestLen = -1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len > bestLen) {
        bestLen = len;
        bestIdx = i;
      }
    }
    const a = pts[bestIdx];
    const b = pts[(bestIdx + 1) % pts.length];
    const mid = {
      x: +((a.x + b.x) / 2).toFixed(3),
      y: +((a.y + b.y) / 2).toFixed(3),
    };
    const next = [...pts];
    next.splice(bestIdx + 1, 0, mid);
    updatePanel({ shape: 'polygon', points: next });
  };

  return (
    <>
      <SectionTitle title="Fill & Bentuk" />
      {selectedBalloon && (
        <>
          <Field label="Tipe Fill">
            <select
              value={selectedBalloon.fillType ?? 'color'}
              onChange={(e) => updateBalloon({ fillType: e.target.value as FillType })}
              style={inputStyle}
            >
              <option value="none">None (Kosong)</option>
              <option value="color">Color (Solid)</option>
              <option value="gradient">Gradient (2 Warna)</option>
            </select>
          </Field>
          {(selectedBalloon.fillType ?? 'color') !== 'none' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Field label="Warna 1">
                  <input
                    type="color"
                    value={selectedBalloon.fillColor}
                    onChange={(e) => updateBalloon({ fillColor: e.target.value })}
                    style={colorInputStyle}
                  />
                </Field>
                {selectedBalloon.fillType === 'gradient' && (
                  <Field label="Warna 2">
                    <input
                      type="color"
                      value={selectedBalloon.fillGradientEnd ?? '#cbd5e1'}
                      onChange={(e) => updateBalloon({ fillGradientEnd: e.target.value })}
                      style={colorInputStyle}
                    />
                  </Field>
                )}
              </div>
              {selectedBalloon.fillType === 'gradient' && (
                <RangeField
                  label={`Sudut Gradient (${selectedBalloon.fillGradientAngle ?? 180}°)`}
                  min={0}
                  max={360}
                  value={selectedBalloon.fillGradientAngle ?? 180}
                  onChange={(v) => updateBalloon({ fillGradientAngle: v })}
                />
              )}
              <RangeField
                label={`Fill Opacity (${selectedBalloon.fillOpacity ?? 100}%)`}
                min={0}
                max={100}
                value={selectedBalloon.fillOpacity ?? 100}
                onChange={(v) => updateBalloon({ fillOpacity: v })}
              />
            </>
          )}
        </>
      )}

      {selectedPanel && (
        <>
          <Field label="Bentuk Panel (Shape)">
            <select
              value={selectedPanel.shape ?? 'rect'}
              onChange={(e) =>
                updatePanel({
                  shape: e.target.value as PanelShape,
                  points: undefined,
                })
              }
              style={inputStyle}
            >
              <option value="rect">Persegi / Kotak</option>
              <option value="circle">Lingkaran / Oval</option>
              <option value="trapezoid">Trapesium</option>
              <option value="parallelogram">Jajar Genjang</option>
              <option value="hexagon">Segienam (Hexagon)</option>
              <option value="diamond">Belah Ketupat</option>
              <option value="star">Bintang Ledakan</option>
              <option value="heart">Hati (Romansa)</option>
              <option value="polygon">Poligon Bebas (Tarik Sudut)</option>
            </select>
          </Field>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={handleAddPolygonVertex} style={{ ...arrangeBtnStyle, flex: 1 }}>
              + Tambah Titik
            </button>
            {selectedPanel.points && (
              <button
                onClick={() => updatePanel({ shape: 'rect', points: undefined })}
                style={{ ...arrangeBtnStyle, color: 'var(--accent)' }}
              >
                Reset Bentuk
              </button>
            )}
          </div>

          <Field label="Tipe Fill Panel">
            <select
              value={selectedPanel.fillType ?? 'color'}
              onChange={(e) => updatePanel({ fillType: e.target.value as FillType })}
              style={inputStyle}
            >
              <option value="none">None (Transparan)</option>
              <option value="color">Color (Solid)</option>
              <option value="gradient">Gradient (2 Warna)</option>
            </select>
          </Field>
          {(selectedPanel.fillType ?? 'color') !== 'none' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Field label="Warna 1">
                  <input
                    type="color"
                    value={selectedPanel.backgroundColor}
                    onChange={(e) => updatePanel({ backgroundColor: e.target.value })}
                    style={colorInputStyle}
                  />
                </Field>
                {selectedPanel.fillType === 'gradient' && (
                  <Field label="Warna 2">
                    <input
                      type="color"
                      value={selectedPanel.fillGradientEnd ?? '#94a3b8'}
                      onChange={(e) => updatePanel({ fillGradientEnd: e.target.value })}
                      style={colorInputStyle}
                    />
                  </Field>
                )}
              </div>
              <RangeField
                label={`Fill Opacity (${selectedPanel.fillOpacity ?? 100}%)`}
                min={0}
                max={100}
                value={selectedPanel.fillOpacity ?? 100}
                onChange={(v) => updatePanel({ fillOpacity: v })}
              />
            </>
          )}
        </>
      )}

      {selectedSfx && (
        <>
          <Field label="Tipe Fill SFX">
            <select
              value={selectedSfx.fillType ?? 'gradient'}
              onChange={(e) => updateSfx({ fillType: e.target.value as FillType })}
              style={inputStyle}
            >
              <option value="gradient">Gradient</option>
              <option value="color">Solid Color</option>
            </select>
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Field label="Warna Atas">
              <input
                type="color"
                value={selectedSfx.fillColor}
                onChange={(e) => updateSfx({ fillColor: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
            {(selectedSfx.fillType ?? 'gradient') === 'gradient' && (
              <Field label="Warna Bawah">
                <input
                  type="color"
                  value={selectedSfx.gradientEnd}
                  onChange={(e) => updateSfx({ gradientEnd: e.target.value })}
                  style={colorInputStyle}
                />
              </Field>
            )}
          </div>
        </>
      )}

      <SectionTitle title="Stroke & Outlines" />
      {selectedBalloon && (
        <>
          <label style={checkLabelStyle}>
            <input
              type="checkbox"
              checked={selectedBalloon.strokeEnabled ?? selectedBalloon.strokeWidth > 0}
              onChange={(e) => updateBalloon({ strokeEnabled: e.target.checked })}
            />
            <span>Aktifkan Stroke</span>
          </label>
          {(selectedBalloon.strokeEnabled ?? selectedBalloon.strokeWidth > 0) && (
            <>
              <Field label="Brush Style">
                <StrokeBrushPicker
                  value={selectedBalloon.strokeStyle ?? 'solid'}
                  onChange={(val) => updateBalloon({ strokeStyle: val })}
                />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Field label="Warna Stroke">
                  <input
                    type="color"
                    value={selectedBalloon.strokeColor}
                    onChange={(e) => updateBalloon({ strokeColor: e.target.value })}
                    style={colorInputStyle}
                  />
                </Field>
                <Field label="Line Join">
                  <select
                    value={selectedBalloon.lineJoin ?? 'round'}
                    onChange={(e) =>
                      updateBalloon({ lineJoin: e.target.value as LineJoinStyle })
                    }
                    style={inputStyle}
                  >
                    <option value="round">Round</option>
                    <option value="miter">Miter</option>
                    <option value="bevel">Bevel</option>
                  </select>
                </Field>
              </div>
              <RangeField
                label={`Tebal Stroke (${selectedBalloon.strokeWidth}px)`}
                min={0}
                max={18}
                value={selectedBalloon.strokeWidth}
                onChange={(v) => updateBalloon({ strokeWidth: v })}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Field label="Outlines">
                  <select
                    value={selectedBalloon.outlines ?? 1}
                    onChange={(e) =>
                      updateBalloon({ outlines: Number(e.target.value) as 1 | 2 })
                    }
                    style={inputStyle}
                  >
                    <option value={1}>1 Outline</option>
                    <option value={2}>2 (Double)</option>
                  </select>
                </Field>
                {(selectedBalloon.outlines ?? 1) === 2 && (
                  <Field label="Warna Luar">
                    <input
                      type="color"
                      value={selectedBalloon.outerStrokeColor ?? '#000000'}
                      onChange={(e) => updateBalloon({ outerStrokeColor: e.target.value })}
                      style={colorInputStyle}
                    />
                  </Field>
                )}
              </div>
            </>
          )}
        </>
      )}

      {selectedPanel && (
        <>
          <Field label="Gaya Border (Brush)">
            <StrokeBrushPicker
              value={selectedPanel.borderStyle ?? 'solid'}
              onChange={(val) => updatePanel({ borderStyle: val })}
            />
          </Field>
          <Field label="Warna Border">
            <input
              type="color"
              value={selectedPanel.borderColor}
              onChange={(e) => updatePanel({ borderColor: e.target.value })}
              style={colorInputStyle}
            />
          </Field>
          <RangeField
            label={`Tebal Border (${selectedPanel.borderWidth}px)`}
            min={0}
            max={20}
            value={selectedPanel.borderWidth}
            onChange={(v) => updatePanel({ borderWidth: v })}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Field label="Outer Border">
              <input
                type="color"
                value={selectedPanel.outerStrokeColor ?? '#ffffff'}
                onChange={(e) => updatePanel({ outerStrokeColor: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
            <RangeField
              label={`Tebal Outer (${selectedPanel.outerStrokeWidth ?? 0}px)`}
              min={0}
              max={12}
              value={selectedPanel.outerStrokeWidth ?? 0}
              onChange={(v) => updatePanel({ outerStrokeWidth: v })}
            />
          </div>
        </>
      )}

      {selectedSfx && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Field label="Outline 1">
              <input
                type="color"
                value={selectedSfx.strokeColor}
                onChange={(e) => updateSfx({ strokeColor: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
            <Field label="Outlines">
              <select
                value={selectedSfx.outlines ?? 1}
                onChange={(e) =>
                  updateSfx({ outlines: Number(e.target.value) as 1 | 2 })
                }
                style={inputStyle}
              >
                <option value={1}>1 Outline</option>
                <option value={2}>2 (Double)</option>
              </select>
            </Field>
          </div>
          {(selectedSfx.outlines ?? 1) === 2 && (
            <Field label="Warna Outline Luar">
              <input
                type="color"
                value={selectedSfx.outerStrokeColor ?? '#ffffff'}
                onChange={(e) => updateSfx({ outerStrokeColor: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
          )}
          <RangeField
            label={`Tebal Outline (${selectedSfx.strokeWidth}px)`}
            min={0}
            max={18}
            value={selectedSfx.strokeWidth}
            onChange={(v) => updateSfx({ strokeWidth: v })}
          />
        </>
      )}

      <SectionTitle title="Shadow" />
      <label style={checkLabelStyle}>
        <input
          type="checkbox"
          checked={activeShadow.enabled}
          onChange={(e) => setShadow({ enabled: e.target.checked })}
        />
        <span>Aktifkan Shadow</span>
      </label>
      {activeShadow.enabled && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Field label="Warna Shadow">
              <input
                type="color"
                value={activeShadow.color}
                onChange={(e) => setShadow({ color: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
            <RangeField
              label={`Opacity (${activeShadow.opacity}%)`}
              min={0}
              max={100}
              value={activeShadow.opacity}
              onChange={(v) => setShadow({ opacity: v })}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <RangeField
              label={`X Offset (${activeShadow.offsetX}px)`}
              min={-25}
              max={25}
              value={activeShadow.offsetX}
              onChange={(v) => setShadow({ offsetX: v })}
            />
            <RangeField
              label={`Y Offset (${activeShadow.offsetY}px)`}
              min={-25}
              max={25}
              value={activeShadow.offsetY}
              onChange={(v) => setShadow({ offsetY: v })}
            />
          </div>
          <RangeField
            label={`Blur (${activeShadow.blur}px)`}
            min={0}
            max={30}
            value={activeShadow.blur}
            onChange={(v) => setShadow({ blur: v })}
          />
        </>
      )}

      <SectionTitle title="Transparansi (Opacity)" />
      <RangeField
        label={`Transparansi Semua (${
          selectedBalloon?.opacity ??
          selectedPanel?.opacity ??
          selectedSfx?.opacity ??
          100
        }%)`}
        min={0}
        max={100}
        value={
          selectedBalloon?.opacity ??
          selectedPanel?.opacity ??
          selectedSfx?.opacity ??
          100
        }
        onChange={(v) => {
          if (selectedBalloon) updateBalloon({ opacity: v });
          else if (selectedPanel) updatePanel({ opacity: v });
          else if (selectedSfx) updateSfx({ opacity: v });
        }}
      />
      {selectedBalloon && (
        <>
          <RangeField
            label={`Transparansi Balon & Garis Saja (${selectedBalloon.balloonOpacity ?? 100}%)`}
            min={0}
            max={100}
            value={selectedBalloon.balloonOpacity ?? 100}
            onChange={(v) => updateBalloon({ balloonOpacity: v })}
          />
          <RangeField
            label={`Transparansi Font Saja (${selectedBalloon.textOpacity ?? 100}%)`}
            min={0}
            max={100}
            value={selectedBalloon.textOpacity ?? 100}
            onChange={(v) => updateBalloon({ textOpacity: v })}
          />
        </>
      )}
    </>
  );
};
