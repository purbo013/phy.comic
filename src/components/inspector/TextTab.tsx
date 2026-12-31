import React from 'react';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import {
  BalloonKind,
  BalloonTailType,
  BalloonTailWidth,
  FillType,
  LetteringSFX,
  SpeechBalloon,
  TextAlignStyle,
} from '../../types/comic';
import {
  btnStyle,
  checkLabelStyle,
  colorInputStyle,
  EmptyHint,
  Field,
  FONTS,
  inputStyle,
  RangeField,
  SectionTitle,
  toggleBtnStyle,
} from './InspectorControls';

interface TextTabProps {
  selectedBalloon?: SpeechBalloon;
  selectedSfx?: LetteringSFX;
  updateBalloon: (patch: Partial<SpeechBalloon>) => void;
  updateSfx: (patch: Partial<LetteringSFX>) => void;
}

export const TextTab: React.FC<TextTabProps> = ({
  selectedBalloon,
  selectedSfx,
  updateBalloon,
  updateSfx,
}) => {
  if (selectedBalloon) {
    return (
      <>
        <Field label="Teks Dialog / Narasi">
          <textarea
            rows={4}
            value={selectedBalloon.text}
            onChange={(e) => updateBalloon({ text: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </Field>
        <Field label="Jenis Balon">
          <select
            value={selectedBalloon.kind}
            onChange={(e) =>
              updateBalloon({ kind: e.target.value as BalloonKind })
            }
            style={inputStyle}
          >
            <option value="speech">Speech</option>
            <option value="thought">Thought</option>
            <option value="scream">Exclamation (Scream)</option>
            <option value="exclamation2">Exclamation 2 (Burst)</option>
            <option value="whisper">Whisper</option>
            <option value="rough">Rough</option>
            <option value="rough2">Rough 2</option>
            <option value="robot">Robot</option>
            <option value="square">Square</option>
            <option value="buzz">Buzz</option>
            <option value="tv">TV</option>
            <option value="caption">Caption Box</option>
          </select>
        </Field>
        <RangeField
          label={`Kelengkungan Badan Balon (${selectedBalloon.roundness ?? 68}%)`}
          min={0}
          max={100}
          value={selectedBalloon.roundness ?? 68}
          onChange={(v) => updateBalloon({ roundness: v })}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <RangeField
            label={`Kepadatan Lekukan (${selectedBalloon.bumpDensity ?? 14})`}
            min={5}
            max={40}
            value={selectedBalloon.bumpDensity ?? 14}
            onChange={(v) => updateBalloon({ bumpDensity: v })}
          />
          <RangeField
            label={`Kedalaman Lekukan (${selectedBalloon.bumpDepth ?? 50}%)`}
            min={10}
            max={100}
            value={selectedBalloon.bumpDepth ?? 50}
            onChange={(v) => updateBalloon({ bumpDepth: v })}
          />
        </div>

        {selectedBalloon.kind !== 'caption' && (
          <>
            <RangeField
              label={`Variety / Variasi Bentuk (${selectedBalloon.variety ?? 50}%)`}
              min={0}
              max={100}
              value={selectedBalloon.variety ?? 50}
              onChange={(v) => updateBalloon({ variety: v })}
            />
            <label style={checkLabelStyle}>
              <input
                type="checkbox"
                checked={selectedBalloon.showTail}
                onChange={(e) => updateBalloon({ showTail: e.target.checked })}
              />
              <span>Tampilkan Ekor Balon</span>
            </label>
            {selectedBalloon.showTail && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <Field label="Tipe Ekor (Tail)">
                    <select
                      value={
                        selectedBalloon.tailType ??
                        (selectedBalloon.kind === 'thought' ? 'bubble' : 'curved')
                      }
                      onChange={(e) =>
                        updateBalloon({
                          tailType: e.target.value as BalloonTailType,
                        })
                      }
                      style={inputStyle}
                    >
                      <option value="curved">Curved</option>
                      <option value="straight">Straight</option>
                      <option value="zigzag">Zigzag</option>
                      <option value="bubble">Bubble Dots</option>
                    </select>
                  </Field>
                  <Field label="Lebar Ekor">
                    <select
                      value={selectedBalloon.tailWidth ?? 'medium'}
                      onChange={(e) =>
                        updateBalloon({
                          tailWidth: e.target.value as BalloonTailWidth,
                        })
                      }
                      style={inputStyle}
                    >
                      <option value="thin">Thin</option>
                      <option value="medium">Medium</option>
                      <option value="wide">Wide</option>
                    </select>
                  </Field>
                </div>
                {(selectedBalloon.tailType ?? 'curved') === 'curved' && (
                  <RangeField
                    label={`Lengkungan Ekor (${selectedBalloon.tailCurve ?? 18})`}
                    min={-120}
                    max={120}
                    value={selectedBalloon.tailCurve ?? 18}
                    onChange={(v) => updateBalloon({ tailCurve: v })}
                  />
                )}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() =>
                      updateBalloon({
                        extraTails: [
                          ...(selectedBalloon.extraTails ?? []),
                          {
                            id: `tail_${Math.random().toString(36).slice(2, 8)}`,
                            x: selectedBalloon.x + selectedBalloon.width + 35,
                            y: selectedBalloon.y + selectedBalloon.height + 35,
                            curve: 16,
                          },
                        ],
                      })
                    }
                    style={{
                      ...btnStyle,
                      flex: 1,
                      background: 'var(--bg-panel-alt)',
                      color: 'var(--accent)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    + Add Tail
                  </button>
                  {(selectedBalloon.extraTails?.length ?? 0) > 0 && (
                    <button
                      onClick={() =>
                        updateBalloon({
                          extraTails: (selectedBalloon.extraTails ?? []).slice(0, -1),
                        })
                      }
                      style={{
                        ...btnStyle,
                        background: 'rgba(239,68,68,0.14)',
                        color: '#fca5a5',
                      }}
                    >
                      Hapus Ekor
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        )}

        <SectionTitle title="Subteks / Baris Kedua (Opsional)" />
        <Field label="Subteks (mis. terjemahan / deskripsi)">
          <textarea
            rows={2}
            placeholder="Kosongkan jika tidak perlu..."
            value={selectedBalloon.subText ?? ''}
            onChange={(e) => updateBalloon({ subText: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </Field>
        {(selectedBalloon.subText ?? '').trim().length > 0 && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <Field label="Warna Subteks">
                <input
                  type="color"
                  value={selectedBalloon.subTextColor ?? '#94a3b8'}
                  onChange={(e) => updateBalloon({ subTextColor: e.target.value })}
                  style={colorInputStyle}
                />
              </Field>
              <RangeField
                label={`Ukuran (${selectedBalloon.subFontSize ?? 12}px)`}
                min={8}
                max={32}
                value={selectedBalloon.subFontSize ?? 12}
                onChange={(v) => updateBalloon({ subFontSize: v })}
              />
            </div>
            <label style={checkLabelStyle}>
              <input
                type="checkbox"
                checked={!!selectedBalloon.subItalic}
                onChange={(e) => updateBalloon({ subItalic: e.target.checked })}
              />
              <span>Subteks Miring (Italic)</span>
            </label>
          </>
        )}

        <SectionTitle title="Tipografi" />
        <Field label="Font">
          <select
            value={selectedBalloon.fontFamily}
            onChange={(e) => updateBalloon({ fontFamily: e.target.value })}
            style={inputStyle}
          >
            {FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </Field>
        <RangeField
          label={`Ukuran Font (${selectedBalloon.fontSize}px)`}
          min={10}
          max={56}
          value={selectedBalloon.fontSize}
          onChange={(v) => updateBalloon({ fontSize: v })}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          <button
            onClick={() => updateBalloon({ fontBold: !(selectedBalloon.fontBold ?? true) })}
            style={toggleBtnStyle(selectedBalloon.fontBold ?? true)}
          >
            <strong>B</strong>
          </button>
          <button
            onClick={() => updateBalloon({ fontItalic: !selectedBalloon.fontItalic })}
            style={toggleBtnStyle(!!selectedBalloon.fontItalic)}
          >
            <em>I</em>
          </button>
          <button
            onClick={() => updateBalloon({ uppercase: !selectedBalloon.uppercase })}
            style={toggleBtnStyle(!!selectedBalloon.uppercase)}
          >
            AA
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {(
            [
              { id: 'left', icon: AlignLeft },
              { id: 'center', icon: AlignCenter },
              { id: 'right', icon: AlignRight },
            ] as const
          ).map((al) => {
            const Icon = al.icon;
            return (
              <button
                key={al.id}
                onClick={() => updateBalloon({ textAlign: al.id as TextAlignStyle })}
                style={toggleBtnStyle((selectedBalloon.textAlign ?? 'center') === al.id)}
              >
                <Icon size={14} />
              </button>
            );
          })}
        </div>

        <RangeField
          label={`Line Height (${(selectedBalloon.lineHeight ?? 1.18).toFixed(2)})`}
          min={80}
          max={200}
          value={Math.round((selectedBalloon.lineHeight ?? 1.18) * 100)}
          onChange={(v) => updateBalloon({ lineHeight: v / 100 })}
        />
        <RangeField
          label={`Letter Spacing (${selectedBalloon.letterSpacing ?? 0}px)`}
          min={-2}
          max={10}
          value={selectedBalloon.letterSpacing ?? 0}
          onChange={(v) => updateBalloon({ letterSpacing: v })}
        />

        <SectionTitle title="Warna, Gradien & Outline Teks" />
        <Field label="Tipe Warna Teks">
          <select
            value={selectedBalloon.textFillType ?? 'color'}
            onChange={(e) =>
              updateBalloon({
                textFillType: e.target.value as 'color' | 'gradient',
              })
            }
            style={inputStyle}
          >
            <option value="color">Solid Color</option>
            <option value="gradient">Gradient (2 Warna)</option>
          </select>
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Field label={selectedBalloon.textFillType === 'gradient' ? 'Warna Teks 1' : 'Warna Teks'}>
            <input
              type="color"
              value={selectedBalloon.textColor}
              onChange={(e) => updateBalloon({ textColor: e.target.value })}
              style={colorInputStyle}
            />
          </Field>
          {selectedBalloon.textFillType === 'gradient' ? (
            <Field label="Warna Teks 2">
              <input
                type="color"
                value={selectedBalloon.textGradientEnd ?? '#f97316'}
                onChange={(e) => updateBalloon({ textGradientEnd: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
          ) : (
            <Field label="Outline Teks">
              <input
                type="color"
                value={selectedBalloon.textStrokeColor ?? '#ffffff'}
                onChange={(e) => updateBalloon({ textStrokeColor: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
          )}
        </div>
        {selectedBalloon.textFillType === 'gradient' && (
          <>
            <RangeField
              label={`Sudut Gradien Teks (${selectedBalloon.textGradientAngle ?? 180}°)`}
              min={0}
              max={360}
              value={selectedBalloon.textGradientAngle ?? 180}
              onChange={(v) => updateBalloon({ textGradientAngle: v })}
            />
            <Field label="Outline Teks">
              <input
                type="color"
                value={selectedBalloon.textStrokeColor ?? '#ffffff'}
                onChange={(e) => updateBalloon({ textStrokeColor: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
          </>
        )}
        <RangeField
          label={`Tebal Outline Teks (${selectedBalloon.textStrokeWidth ?? 0}px)`}
          min={0}
          max={10}
          value={selectedBalloon.textStrokeWidth ?? 0}
          onChange={(v) => updateBalloon({ textStrokeWidth: v })}
        />
      </>
    );
  }

  if (selectedSfx) {
    return (
      <>
        <Field label="Teks SFX">
          <input
            type="text"
            value={selectedSfx.text}
            onChange={(e) => updateSfx({ text: e.target.value })}
            style={inputStyle}
          />
        </Field>
        <Field label="Font">
          <select
            value={selectedSfx.fontFamily}
            onChange={(e) => updateSfx({ fontFamily: e.target.value })}
            style={inputStyle}
          >
            {FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </Field>
        <RangeField
          label={`Ukuran Font (${selectedSfx.fontSize}px)`}
          min={20}
          max={150}
          value={selectedSfx.fontSize}
          onChange={(v) => updateSfx({ fontSize: v })}
        />
        <label style={checkLabelStyle}>
          <input
            type="checkbox"
            checked={!!selectedSfx.fontItalic}
            onChange={(e) => updateSfx({ fontItalic: e.target.checked })}
          />
          <span>Miring (Italic)</span>
        </label>
        <RangeField
          label={`Letter Spacing (${selectedSfx.letterSpacing ?? 0}px)`}
          min={-4}
          max={16}
          value={selectedSfx.letterSpacing ?? 0}
          onChange={(v) => updateSfx({ letterSpacing: v })}
        />
        <SectionTitle title="Warna & Gradien Teks SFX" />
        <Field label="Tipe Warna Teks">
          <select
            value={selectedSfx.fillType ?? 'gradient'}
            onChange={(e) => updateSfx({ fillType: e.target.value as FillType })}
            style={inputStyle}
          >
            <option value="gradient">Gradient (2 Warna)</option>
            <option value="color">Solid Color</option>
          </select>
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Field label={(selectedSfx.fillType ?? 'gradient') === 'gradient' ? 'Warna 1' : 'Warna Teks'}>
            <input
              type="color"
              value={selectedSfx.fillColor}
              onChange={(e) => updateSfx({ fillColor: e.target.value })}
              style={colorInputStyle}
            />
          </Field>
          {(selectedSfx.fillType ?? 'gradient') === 'gradient' && (
            <Field label="Warna 2">
              <input
                type="color"
                value={selectedSfx.gradientEnd}
                onChange={(e) => updateSfx({ gradientEnd: e.target.value })}
                style={colorInputStyle}
              />
            </Field>
          )}
        </div>
        {(selectedSfx.fillType ?? 'gradient') === 'gradient' && (
          <RangeField
            label={`Sudut Gradien (${selectedSfx.fillGradientAngle ?? 180}°)`}
            min={0}
            max={360}
            value={selectedSfx.fillGradientAngle ?? 180}
            onChange={(v) => updateSfx({ fillGradientAngle: v })}
          />
        )}
      </>
    );
  }

  return <EmptyHint text="Pilih Balon Kata atau Teks SFX untuk mengatur tipografi." />;
};
