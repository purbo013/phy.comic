import React from 'react';
import { Sparkles } from 'lucide-react';
import {
  AnimationPreset,
  ComicPage,
  ComicPanel,
  ElementAnimation,
  LetteringSFX,
  SelectionTarget,
  SpeechBalloon,
} from '../../types/comic';
import {
  btnStyle,
  checkLabelStyle,
  EmptyHint,
  Field,
  inputStyle,
  RangeField,
  SectionTitle,
} from './InspectorControls';

interface AnimationTabProps {
  page: ComicPage;
  selection: SelectionTarget;
  selectedPanel?: ComicPanel;
  selectedBalloon?: SpeechBalloon;
  selectedSfx?: LetteringSFX;
  onUpdatePage: (updater: (prev: ComicPage) => ComicPage) => void;
  updatePanel: (patch: Partial<ComicPanel>) => void;
  updateBalloon: (patch: Partial<SpeechBalloon>) => void;
  updateSfx: (patch: Partial<LetteringSFX>) => void;
}

const DEFAULT_ANIM: ElementAnimation = {
  preset: 'none',
  delay: 0,
  duration: 0.8,
  intensity: 60,
  loop: false,
};

export const AnimationTab: React.FC<AnimationTabProps> = ({
  page,
  selection,
  selectedPanel,
  selectedBalloon,
  selectedSfx,
  onUpdatePage,
  updatePanel,
  updateBalloon,
  updateSfx,
}) => {
  const currentAnim: ElementAnimation =
    selectedPanel?.animation ??
    selectedBalloon?.animation ??
    selectedSfx?.animation ??
    DEFAULT_ANIM;

  const setAnim = (patch: Partial<ElementAnimation>) => {
    const next: ElementAnimation = { ...currentAnim, ...patch };
    if (selectedPanel) updatePanel({ animation: next });
    else if (selectedBalloon) updateBalloon({ animation: next });
    else if (selectedSfx) updateSfx({ animation: next });
  };

  const handleAutoAnimatePage = () => {
    onUpdatePage((prev) => {
      let t = 0;
      const panels = prev.panels.map((p) => {
        const anim: ElementAnimation = p.image
          ? { preset: 'ken-burns-in', delay: 0, duration: prev.durationSec ?? 5, intensity: 55 }
          : { preset: 'fade', delay: +(t * 0.25).toFixed(2), duration: 0.6, intensity: 60 };
        t++;
        return { ...p, animation: anim };
      });
      let bt = 0.5;
      const balloons = prev.balloons.map((b) => {
        const anim: ElementAnimation = {
          preset: b.kind === 'thought' ? 'float' : 'pop',
          delay: +bt.toFixed(2),
          duration: 0.55,
          intensity: 65,
          loop: b.kind === 'thought',
        };
        bt += 0.7;
        return { ...b, animation: anim };
      });
      let st = bt + 0.2;
      const letterings = prev.letterings.map((s) => {
        const anim: ElementAnimation = {
          preset: 'impact',
          delay: +st.toFixed(2),
          duration: 0.5,
          intensity: 75,
        };
        st += 0.6;
        return { ...s, animation: anim };
      });
      return {
        ...prev,
        durationSec: Math.max(prev.durationSec ?? 5, Math.ceil(st + 1.5)),
        panels,
        balloons,
        letterings,
      };
    });
  };

  return (
    <>
      <SectionTitle icon={<Sparkles size={13} />} title="Motion Comic Halaman" />
      <RangeField
        label={`Durasi Video / Preview (${page.durationSec ?? 5} detik)`}
        min={2}
        max={15}
        value={page.durationSec ?? 5}
        onChange={(v) => onUpdatePage((prev) => ({ ...prev, durationSec: v }))}
      />
      <button
        onClick={handleAutoAnimatePage}
        style={{
          ...btnStyle,
          background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
          color: '#111',
        }}
        title="Otomatis berikan animasi berurutan (Ken Burns foto, Pop balon, Impact SFX) ke seluruh halaman"
      >
        <Sparkles size={14} /> Auto-Animasi Semua Elemen
      </button>

      <SectionTitle title="Animasi Elemen Terpilih" />
      {!selection ? (
        <EmptyHint text="Klik Panel, Balon, atau SFX di kanvas untuk mengatur animasinya, lalu tekan tombol Play di toolbar atas untuk melihat hasilnya." />
      ) : (
        <>
          <Field label="Efek Gerakan">
            <select
              value={currentAnim.preset}
              onChange={(e) => setAnim({ preset: e.target.value as AnimationPreset })}
              style={inputStyle}
            >
              <option value="none">Diam (None)</option>
              <option value="pop">Pop-in (Membal)</option>
              <option value="fade">Fade In (Halus)</option>
              <option value="slide-up">Slide Naik</option>
              <option value="slide-left">Slide dari Kanan</option>
              <option value="impact">Impact Stamp (Hentakan)</option>
              <option value="shake">Shake / Getar Aksi</option>
              <option value="float">Float / Melayang</option>
              <option value="pulse">Pulse / Detak</option>
              {selectedPanel && (
                <>
                  <option value="ken-burns-in">Ken Burns: Zoom In Foto</option>
                  <option value="ken-burns-out">Ken Burns: Zoom Out Foto</option>
                </>
              )}
              {selectedBalloon && (
                <option value="typewriter">Typewriter (Ketikan Huruf)</option>
              )}
            </select>
          </Field>

          {currentAnim.preset !== 'none' && (
            <>
              <RangeField
                label={`Delay Mulai (${currentAnim.delay.toFixed(1)}s)`}
                min={0}
                max={100}
                value={Math.round(currentAnim.delay * 10)}
                onChange={(v) => setAnim({ delay: v / 10 })}
              />
              <RangeField
                label={`Durasi Gerakan (${currentAnim.duration.toFixed(1)}s)`}
                min={2}
                max={80}
                value={Math.round(currentAnim.duration * 10)}
                onChange={(v) => setAnim({ duration: v / 10 })}
              />
              <RangeField
                label={`Intensitas (${currentAnim.intensity ?? 60}%)`}
                min={10}
                max={100}
                value={currentAnim.intensity ?? 60}
                onChange={(v) => setAnim({ intensity: v })}
              />
              {(currentAnim.preset === 'shake' ||
                currentAnim.preset === 'float' ||
                currentAnim.preset === 'pulse') && (
                <label style={checkLabelStyle}>
                  <input
                    type="checkbox"
                    checked={!!currentAnim.loop}
                    onChange={(e) => setAnim({ loop: e.target.checked })}
                  />
                  <span>Ulang Terus-Menerus (Loop)</span>
                </label>
              )}
            </>
          )}
        </>
      )}
    </>
  );
};
