import React, { useRef } from 'react';
import { ImageOff, Upload, Wand2 } from 'lucide-react';
import { CANVAS_SIZE_PRESETS } from '../../data/layouts';
import {
  ComicPage,
  ComicPanel,
  FilterPreset,
  PageTexture,
} from '../../types/comic';
import {
  btnStyle,
  colorInputStyle,
  Field,
  FILTERS,
  inputStyle,
  NumberField,
  RangeField,
  SectionTitle,
} from './InspectorControls';

interface PageFilterTabProps {
  projectTitle: string;
  page: ComicPage;
  selectedPanel?: ComicPanel;
  projectImages: string[];
  onChangeTitle: (title: string) => void;
  onUpdatePage: (updater: (prev: ComicPage) => ComicPage) => void;
  updatePanel: (patch: Partial<ComicPanel>) => void;
}

export const PageFilterTab: React.FC<PageFilterTabProps> = ({
  projectTitle,
  page,
  selectedPanel,
  projectImages,
  onChangeTitle,
  onUpdatePage,
  updatePanel,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPanel) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updatePanel({
          image: { src: reader.result, offsetX: 0, offsetY: 0, scale: 1, rotation: 0 },
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <>
      {selectedPanel && (
        <>
          <SectionTitle icon={<Wand2 size={13} />} title="Foto & Filter Panel" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadImage}
            style={{ display: 'none' }}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{ ...btnStyle, flex: 1, background: 'var(--accent)', color: '#111' }}
            >
              <Upload size={14} /> {selectedPanel.image ? 'Ganti Foto' : 'Pilih Foto'}
            </button>
            {selectedPanel.image && (
              <button
                onClick={() => updatePanel({ image: undefined })}
                title="Hapus foto dari panel"
                style={{ ...btnStyle, background: 'var(--bg-panel-alt)' }}
              >
                <ImageOff size={14} />
              </button>
            )}
          </div>

          {projectImages.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                PAKAI GAMBAR YANG SUDAH ADA DI KANVAS
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {projectImages.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    title="Masukkan gambar ini ke panel terpilih"
                    onClick={() =>
                      updatePanel({
                        image: { src, offsetX: 0, offsetY: 0, scale: 1, rotation: 0 },
                      })
                    }
                    style={{
                      padding: 2,
                      borderRadius: 6,
                      border:
                        selectedPanel.image?.src === src
                          ? '2px solid var(--accent)'
                          : '1px solid var(--border)',
                      background: '#111318',
                      cursor: 'pointer',
                      overflow: 'hidden',
                      height: 62,
                    }}
                  >
                    <img
                      src={src}
                      alt={`Gambar ${idx + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: 4,
                        display: 'block',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedPanel.image && (
            <>
              <Field label="Preset Filter Komik">
                <select
                  value={selectedPanel.filter.preset}
                  onChange={(e) =>
                    updatePanel({
                      filter: {
                        ...selectedPanel.filter,
                        preset: e.target.value as FilterPreset,
                      },
                    })
                  }
                  style={inputStyle}
                >
                  {FILTERS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </Field>
              <RangeField
                label={`Intensitas (${selectedPanel.filter.intensity}%)`}
                min={0}
                max={100}
                value={selectedPanel.filter.intensity}
                onChange={(v) =>
                  updatePanel({ filter: { ...selectedPanel.filter, intensity: v } })
                }
              />
              <RangeField
                label={`Brightness (${selectedPanel.filter.brightness})`}
                min={-50}
                max={50}
                value={selectedPanel.filter.brightness}
                onChange={(v) =>
                  updatePanel({ filter: { ...selectedPanel.filter, brightness: v } })
                }
              />
              <RangeField
                label={`Contrast (${selectedPanel.filter.contrast})`}
                min={-50}
                max={50}
                value={selectedPanel.filter.contrast}
                onChange={(v) =>
                  updatePanel({ filter: { ...selectedPanel.filter, contrast: v } })
                }
              />
              <RangeField
                label={`Zoom Foto (${Math.round(selectedPanel.image.scale * 100)}%)`}
                min={20}
                max={600}
                value={Math.round(selectedPanel.image.scale * 100)}
                onChange={(v) =>
                  updatePanel({
                    image: { ...selectedPanel.image!, scale: v / 100 },
                  })
                }
              />
              <button
                onClick={() =>
                  updatePanel({
                    image: {
                      ...selectedPanel.image!,
                      offsetX: 0,
                      offsetY: 0,
                      scale: 1,
                      rotation: 0,
                    },
                  })
                }
                style={{
                  ...btnStyle,
                  background: 'var(--bg-panel-alt)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border)',
                }}
              >
                Reset Posisi &amp; Zoom Foto
              </button>
              <RangeField
                label={`Rotasi Foto (${selectedPanel.image.rotation}°)`}
                min={-45}
                max={45}
                value={selectedPanel.image.rotation}
                onChange={(v) =>
                  updatePanel({
                    image: { ...selectedPanel.image!, rotation: v },
                  })
                }
              />
            </>
          )}
        </>
      )}

      <SectionTitle title="Pengaturan Halaman" />
      <Field label="Judul Proyek">
        <input
          type="text"
          value={projectTitle}
          onChange={(e) => onChangeTitle(e.target.value)}
          style={inputStyle}
        />
      </Field>
      <Field label="Nama Halaman">
        <input
          type="text"
          value={page.name}
          onChange={(e) =>
            onUpdatePage((prev) => ({ ...prev, name: e.target.value }))
          }
          style={inputStyle}
        />
      </Field>
      <Field label="Ukuran Kertas / Kanvas">
        <select
          value={
            CANVAS_SIZE_PRESETS.some((s) => s.w === page.width && s.h === page.height)
              ? `${page.width}x${page.height}`
              : 'custom'
          }
          onChange={(e) => {
            const found = CANVAS_SIZE_PRESETS.find((s) => `${s.w}x${s.h}` === e.target.value);
            if (found) {
              onUpdatePage((prev) => ({ ...prev, width: found.w, height: found.h }));
            }
          }}
          style={inputStyle}
        >
          {CANVAS_SIZE_PRESETS.map((s) => (
            <option key={s.id} value={`${s.w}x${s.h}`}>
              {s.label}
            </option>
          ))}
          <option value="custom">Custom ({page.width}×{page.height})</option>
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <NumberField
          label="Lebar Kanvas (px)"
          value={page.width}
          onChange={(v) =>
            onUpdatePage((prev) => ({ ...prev, width: Math.max(200, Math.min(4000, v)) }))
          }
        />
        <NumberField
          label="Tinggi Kanvas (px)"
          value={page.height}
          onChange={(v) =>
            onUpdatePage((prev) => ({ ...prev, height: Math.max(200, Math.min(6000, v)) }))
          }
        />
      </div>
      <Field label="Latar Halaman">
        <select
          value={page.backgroundType ?? 'color'}
          onChange={(e) =>
            onUpdatePage((prev) => ({
              ...prev,
              backgroundType: e.target.value as 'color' | 'gradient',
            }))
          }
          style={inputStyle}
        >
          <option value="color">Solid Color</option>
          <option value="gradient">Gradient</option>
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Field label="Warna 1">
          <input
            type="color"
            value={page.backgroundColor}
            onChange={(e) =>
              onUpdatePage((prev) => ({ ...prev, backgroundColor: e.target.value }))
            }
            style={colorInputStyle}
          />
        </Field>
        {page.backgroundType === 'gradient' && (
          <Field label="Warna 2">
            <input
              type="color"
              value={page.backgroundGradientEnd ?? '#1e293b'}
              onChange={(e) =>
                onUpdatePage((prev) => ({
                  ...prev,
                  backgroundGradientEnd: e.target.value,
                }))
              }
              style={colorInputStyle}
            />
          </Field>
        )}
      </div>
      <Field label="Tekstur Kertas / Efek Latar">
        <select
          value={page.texture ?? 'none'}
          onChange={(e) =>
            onUpdatePage((prev) => ({
              ...prev,
              texture: e.target.value as PageTexture,
            }))
          }
          style={inputStyle}
        >
          <option value="none">Polos (None)</option>
          <option value="halftone">Halftone Dots</option>
          <option value="paper">Paper Grain</option>
          <option value="speedlines">Manga Speed Lines</option>
        </select>
      </Field>
    </>
  );
};
