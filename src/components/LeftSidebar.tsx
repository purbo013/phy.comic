import React, { useState } from 'react';
import {
  LayoutGrid,
  MessageSquare,
  FileStack,
  Plus,
  Trash2,
  Copy,
  Sparkles,
  Palette,
  BookmarkPlus,
  Zap,
} from 'lucide-react';
import { BalloonKind, ComicPage } from '../types/comic';
import { LAYOUT_PRESETS, LayoutPreset } from '../data/layouts';
import { SFX_PRESETS, SfxCategory, SfxPreset } from '../data/sfxPresets';
import { LetteringStylePreset } from '../data/letteringStyles';
import { BALLOON_CATALOG } from '../data/balloonCatalog';
import { BalloonThumb } from './sidebar/BalloonThumb';
import { PageThumbnail } from './sidebar/PageThumbnail';

interface LeftSidebarProps {
  pages: ComicPage[];
  activePageId: string;
  letteringStyles: LetteringStylePreset[];
  canSaveStyle: boolean;
  onSelectPage: (id: string) => void;
  onAddPage: () => void;
  onDuplicatePage: (id: string) => void;
  onDeletePage: (id: string) => void;
  onApplyLayout: (preset: LayoutPreset) => void;
  onAddCustomGrid: (cols: number, rows: number, gutter: number, replace: boolean) => void;
  onAddEmptyPanel: () => void;
  onAddBalloon: (kind: BalloonKind, stylePreset?: string) => void;
  onAddLettering: (preset?: SfxPreset) => void;
  onApplyStyle: (style: LetteringStylePreset) => void;
  onSaveCurrentStyle: () => void;
  onDeleteCustomStyle: (id: string) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  pages,
  activePageId,
  letteringStyles,
  canSaveStyle,
  onSelectPage,
  onAddPage,
  onDuplicatePage,
  onDeletePage,
  onApplyLayout,
  onAddCustomGrid,
  onAddEmptyPanel,
  onAddBalloon,
  onAddLettering,
  onApplyStyle,
  onSaveCurrentStyle,
  onDeleteCustomStyle,
}) => {
  const [tab, setTab] = useState<'layouts' | 'balloons' | 'sfx' | 'styles' | 'pages'>('layouts');
  const [gridCols, setGridCols] = useState(2);
  const [gridRows, setGridRows] = useState(2);
  const [gridGutter, setGridGutter] = useState(16);
  const [sfxCat, setSfxCat] = useState<'all' | SfxCategory>('all');
  const filteredSfx =
    sfxCat === 'all' ? SFX_PRESETS : SFX_PRESETS.filter((s) => s.category === sfxCat);

  return (
    <aside
      style={{
        width: 284,
        background: 'var(--bg-panel)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-panel-alt)',
        }}
      >
        {[
          { id: 'layouts', label: 'Layout', icon: LayoutGrid },
          { id: 'balloons', label: 'Balon', icon: MessageSquare },
          { id: 'sfx', label: 'SFX', icon: Zap },
          { id: 'styles', label: 'Styles', icon: Palette },
          { id: 'pages', label: 'Hal', icon: FileStack },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '10px 4px',
                border: 'none',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                background: active ? 'var(--bg-panel)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
        {tab === 'layouts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={onAddEmptyPanel} style={primaryBtnStyle}>
              <Plus size={15} /> Tambah Panel Bebas
            </button>

            {/* Custom Grid Builder */}
            <div
              style={{
                background: 'var(--bg-panel-alt)',
                border: '1px solid var(--border)',
                borderRadius: 7,
                padding: 10,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>
                BUAT GRID SENDIRI
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 10.5, color: 'var(--text-muted)' }}>
                  Kolom
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={gridCols}
                    onChange={(e) => setGridCols(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                    style={miniInputStyle}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 10.5, color: 'var(--text-muted)' }}>
                  Baris
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={gridRows}
                    onChange={(e) => setGridRows(Math.max(1, Math.min(6, Number(e.target.value) || 1)))}
                    style={miniInputStyle}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 10.5, color: 'var(--text-muted)' }}>
                  Jarak
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={gridGutter}
                    onChange={(e) => setGridGutter(Math.max(0, Math.min(60, Number(e.target.value) || 0)))}
                    style={miniInputStyle}
                  />
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button
                  onClick={() => onAddCustomGrid(gridCols, gridRows, gridGutter, false)}
                  style={{
                    ...primaryBtnStyle,
                    padding: '6px 8px',
                    fontSize: 11.5,
                  }}
                  title="Tambahkan grid baru di atas kanvas tanpa menghapus gambar/panel yang sudah ada"
                >
                  + Tambah Grid
                </button>
                <button
                  onClick={() => onAddCustomGrid(gridCols, gridRows, gridGutter, true)}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-panel)',
                    color: 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: 11.5,
                    cursor: 'pointer',
                  }}
                  title="Ganti seluruh panel halaman dengan grid ini"
                >
                  Ganti Semua
                </button>
              </div>
            </div>

            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: 0.4, marginTop: 2 }}>
              TEMPLATE HALAMAN ({LAYOUT_PRESETS.length})
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {LAYOUT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  className="studio-card"
                  onClick={() => onApplyLayout(preset)}
                  title={preset.description}
                  style={{
                    background: 'var(--bg-panel-alt)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: 8,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <svg
                    viewBox="0 0 100 140"
                    style={{
                      width: 66,
                      height: 92,
                      background: '#ffffff',
                      borderRadius: 3,
                      padding: 4,
                    }}
                  >
                    {preset.rects.map((r, idx) => (
                      <rect
                        key={idx}
                        x={6 + r.x * 88}
                        y={6 + r.y * 128}
                        width={r.w * 88}
                        height={r.h * 128}
                        fill="#cbd5e1"
                        stroke="#1e293b"
                        strokeWidth={2}
                        rx={2}
                      />
                    ))}
                  </svg>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-main)' }}>
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'balloons' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: 0.4 }}>
              BALON KATA &amp; CAPTION ({BALLOON_CATALOG.length})
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {BALLOON_CATALOG.map((item, i) => (
                <button
                  key={i}
                  className="studio-card"
                  onClick={() => onAddBalloon(item.kind, item.preset)}
                  style={{
                    background: '#1c202a',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: '6px 4px 7px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <BalloonThumb item={item} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-main)' }}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'sfx' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
              LETTERING / EFEK SUARA (SFX)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'aksi', label: 'Aksi' },
                  { id: 'gerak', label: 'Gerak' },
                  { id: 'suasana', label: 'Suasana' },
                  { id: 'komedi', label: 'Komedi' },
                  { id: 'romansa', label: 'Romansa' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSfxCat(cat.id)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 999,
                    border:
                      sfxCat === cat.id
                        ? '1px solid var(--accent)'
                        : '1px solid var(--border)',
                    background:
                      sfxCat === cat.id ? 'rgba(245,158,11,0.18)' : 'var(--bg-panel-alt)',
                    color: sfxCat === cat.id ? 'var(--accent)' : 'var(--text-muted)',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {filteredSfx.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onAddLettering(preset)}
                  style={{
                    ...cardBtnStyle,
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: `${preset.fontFamily}, sans-serif`,
                    fontSize: 17,
                    letterSpacing: 0.8,
                    background: `linear-gradient(180deg, ${preset.fillColor}22, ${preset.gradientEnd}33)`,
                    border: `1px solid ${preset.gradientEnd}66`,
                    color: preset.fillColor,
                    textShadow: `1px 1px 0 ${preset.strokeColor}`,
                    padding: '9px 6px',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Sparkles size={11} />
                    {preset.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'styles' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              onClick={onSaveCurrentStyle}
              disabled={!canSaveStyle}
              title="Racik warna/gradien/outline/font di Inspector kanan, lalu simpan sebagai style baru"
              style={{
                ...primaryBtnStyle,
                opacity: canSaveStyle ? 1 : 0.45,
                cursor: canSaveStyle ? 'pointer' : 'not-allowed',
              }}
            >
              <BookmarkPlus size={15} /> Simpan Style Racikan Saya
            </button>

            <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
              Klik <strong>ABC</strong> untuk menerapkan style ke teks/balon terpilih (atau tambah SFX baru).
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {letteringStyles.map((st) => {
                const gradId = `grad_${st.id}`;
                return (
                  <div
                    key={st.id}
                    className="studio-card"
                    onClick={() => onApplyStyle(st)}
                    title={st.name}
                    style={{
                      position: 'relative',
                      background: 'linear-gradient(180deg, #eef2f7 0%, #dce3ee 100%)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: '6px 4px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 2,
                      overflow: 'hidden',
                    }}
                  >
                    {st.custom && (
                      <button
                        title="Hapus style kustom"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomStyle(st.id);
                        }}
                        style={{
                          position: 'absolute',
                          top: 2,
                          right: 2,
                          background: 'rgba(15,23,42,0.75)',
                          color: '#fca5a5',
                          border: 'none',
                          borderRadius: 4,
                          padding: 2,
                          cursor: 'pointer',
                          display: 'inline-flex',
                        }}
                      >
                        <Trash2 size={10} />
                      </button>
                    )}
                    <svg viewBox="0 0 120 48" style={{ width: '100%', height: 42 }}>
                      <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={st.fillColor} />
                          <stop
                            offset="100%"
                            stopColor={st.fillType === 'color' ? st.fillColor : st.gradientEnd}
                          />
                        </linearGradient>
                      </defs>
                      <g transform={`translate(60, 29) skewX(${st.skewX * 0.6})`}>
                        {st.shadow.enabled && (
                          <text
                            x={Math.max(-4, Math.min(4, st.shadow.offsetX * 0.6))}
                            y={Math.max(-4, Math.min(4, st.shadow.offsetY * 0.6))}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontFamily={`"${st.fontFamily}", Impact, sans-serif`}
                            fontSize="28"
                            fontWeight="900"
                            fill={st.shadow.color}
                            opacity={st.shadow.opacity / 100}
                          >
                            ABC
                          </text>
                        )}
                        {st.outlines === 2 && (
                          <text
                            x="0"
                            y="0"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontFamily={`"${st.fontFamily}", Impact, sans-serif`}
                            fontSize="28"
                            fontWeight="900"
                            fill="none"
                            stroke={st.outerStrokeColor}
                            strokeWidth={Math.min(9, st.strokeWidth * 1.45)}
                            strokeLinejoin="round"
                          >
                            ABC
                          </text>
                        )}
                        <text
                          x="0"
                          y="0"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontFamily={`"${st.fontFamily}", Impact, sans-serif`}
                          fontSize="28"
                          fontWeight="900"
                          fill={`url(#${gradId})`}
                          stroke={st.strokeColor}
                          strokeWidth={Math.min(5.5, st.strokeWidth * 0.75)}
                          strokeLinejoin="round"
                          paintOrder="stroke fill"
                        >
                          ABC
                        </text>
                      </g>
                    </svg>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 600,
                        color: '#1e293b',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '100%',
                      }}
                    >
                      {st.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'pages' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={onAddPage} style={primaryBtnStyle}>
              <Plus size={15} /> Tambah Halaman
            </button>

            {pages.map((p, idx) => {
              const active = p.id === activePageId;
              return (
                <div
                  key={p.id}
                  onClick={() => onSelectPage(p.id)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    padding: 8,
                    borderRadius: 8,
                    background: active ? 'var(--bg-hover)' : 'var(--bg-panel-alt)',
                    border: active ? '2px solid var(--accent)' : '1px solid var(--border)',
                    cursor: 'pointer',
                  }}
                >
                  <PageThumbnail page={p} />
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 12,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {idx + 1}. {p.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {p.panels.length} panel • {p.balloons.length} balon
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                      <button
                        title="Duplikat halaman"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicatePage(p.id);
                        }}
                        style={iconBtnStyle}
                      >
                        <Copy size={13} />
                      </button>
                      {pages.length > 1 && (
                        <button
                          title="Hapus halaman"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeletePage(p.id);
                          }}
                          style={{ ...iconBtnStyle, color: 'var(--danger)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};

const primaryBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '8px 12px',
  borderRadius: 6,
  border: 'none',
  background: 'var(--accent)',
  color: '#111111',
  fontWeight: 700,
  cursor: 'pointer',
};

const cardBtnStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 2,
  padding: '8px 10px',
  borderRadius: 6,
  border: '1px solid var(--border)',
  background: 'var(--bg-panel-alt)',
  cursor: 'pointer',
  textAlign: 'left',
};

const iconBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  padding: 4,
  borderRadius: 4,
};

const miniInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '4px 6px',
  borderRadius: 5,
  border: '1px solid var(--border)',
  background: 'var(--bg-panel)',
  color: 'var(--text-main)',
  fontSize: 12,
};
