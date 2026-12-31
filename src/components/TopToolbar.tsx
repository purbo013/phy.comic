import React, { useRef } from 'react';
import {
  BookOpen,
  Download,
  FilePlus2,
  Film,
  FolderOpen,
  Hand,
  Maximize2,
  MousePointer,
  Play,
  Printer,
  Redo2,
  Save,
  Square,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CANVAS_SIZE_PRESETS } from '../data/layouts';
import { ComicPage, SelectionTarget } from '../types/comic';

interface TopToolbarProps {
  projectTitle: string;
  activePage: ComicPage;
  selection: SelectionTarget;
  panImageMode: boolean;
  panelEditMode: 'resize' | 'reshape';
  sfxEditMode: 'resize' | 'warp';
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  exporting: boolean;
  isPlaying: boolean;
  videoProgress: number | null;
  onSetPanImageMode: (v: boolean) => void;
  onSetPanelEditMode: (m: 'resize' | 'reshape') => void;
  onSetSfxEditMode: (m: 'resize' | 'warp') => void;
  onTogglePlay: () => void;
  onNewProject: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onFitHeight: () => void;
  onResizePage: (w: number, h: number) => void;
  onOpenFile: (file: File) => void;
  onSave: () => void;
  onExportPng: () => void;
  onExportVideo: () => void;
  onPrintPdf: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  projectTitle,
  activePage,
  selection,
  panImageMode,
  panelEditMode,
  sfxEditMode,
  canUndo,
  canRedo,
  zoom,
  exporting,
  isPlaying,
  videoProgress,
  onSetPanImageMode,
  onSetPanelEditMode,
  onSetSfxEditMode,
  onTogglePlay,
  onNewProject,
  onUndo,
  onRedo,
  onZoomOut,
  onZoomIn,
  onFitHeight,
  onResizePage,
  onOpenFile,
  onSave,
  onExportPng,
  onExportVideo,
  onPrintPdf,
}) => {
  const loadInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header
      style={{
        height: 54,
        background: 'linear-gradient(180deg, #1d212b 0%, #171a22 100%)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 14px',
        gap: 10,
        flexShrink: 0,
        boxShadow: '0 2px 10px rgba(0,0,0,0.28)',
        zIndex: 20,
      }}
    >
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 165 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
            color: '#111',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 3px 10px rgba(245, 158, 11, 0.35)',
            flexShrink: 0,
          }}
        >
          <BookOpen size={17} strokeWidth={2.4} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 13, letterSpacing: -0.2 }}>
            PhyComic Studio
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: 140,
            }}
          >
            {projectTitle}
          </div>
        </div>
      </div>

      {/* Center Tool Groups */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'nowrap' }}>
        {/* Pointer / Pan Segmented Group */}
        <div style={segmentGroupStyle}>
          <button
            onClick={() => onSetPanImageMode(false)}
            style={segmentBtnStyle(!panImageMode)}
            title="Mode Pilih & Geser Elemen"
          >
            <MousePointer size={13} /> Pilih
          </button>
          <button
            onClick={() => onSetPanImageMode(true)}
            style={segmentBtnStyle(panImageMode)}
            title="Mode Geser & Zoom Foto di Dalam Panel (atau tahan Alt)"
          >
            <Hand size={13} /> Geser Foto
          </button>
        </div>

        {/* Contextual Panel Edit Mode */}
        {selection?.type === 'panel' && (
          <div style={segmentGroupStyle}>
            <button
              onClick={() => onSetPanelEditMode('resize')}
              style={segmentBtnStyle(panelEditMode === 'resize')}
            >
              Resize
            </button>
            <button
              onClick={() => onSetPanelEditMode('reshape')}
              style={segmentBtnStyle(panelEditMode === 'reshape')}
            >
              Tarik Sudut
            </button>
          </div>
        )}

        {/* Contextual SFX Edit Mode */}
        {selection?.type === 'lettering' && (
          <div style={segmentGroupStyle}>
            <button
              onClick={() => onSetSfxEditMode('resize')}
              style={segmentBtnStyle(sfxEditMode === 'resize')}
            >
              Resize
            </button>
            <button
              onClick={() => onSetSfxEditMode('warp')}
              style={segmentBtnStyle(sfxEditMode === 'warp')}
            >
              Tarik Sudut
            </button>
          </div>
        )}

        {/* Play / Stop Motion Comic Preview */}
        <button
          onClick={onTogglePlay}
          style={{
            ...toolBtnStyle(isPlaying),
            background: isPlaying ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.16)',
            borderColor: isPlaying ? '#ef4444' : '#10b981',
            color: isPlaying ? '#fca5a5' : '#34d399',
          }}
          title="Putar / Hentikan Preview Animasi Motion Comic"
        >
          {isPlaying ? <Square size={12} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          {isPlaying ? 'Stop' : 'Play'}
        </button>

        {/* Undo / Redo */}
        <div style={segmentGroupStyle}>
          <button
            onClick={onUndo}
            disabled={!canUndo}
            style={{ ...segmentBtnStyle(false), opacity: canUndo ? 1 : 0.35 }}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={13} />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            style={{ ...segmentBtnStyle(false), opacity: canRedo ? 1 : 0.35 }}
            title="Redo (Ctrl+Y)"
          >
            <Redo2 size={13} />
          </button>
        </div>

        {/* Zoom Segmented Group */}
        <div style={segmentGroupStyle}>
          <button onClick={onZoomOut} style={segmentBtnStyle(false)} title="Perkecil">
            <ZoomOut size={13} />
          </button>
          <span
            style={{
              fontSize: 11.5,
              minWidth: 42,
              textAlign: 'center',
              fontWeight: 600,
              color: 'var(--text-main)',
            }}
          >
            {Math.round(zoom * 100)}%
          </span>
          <button onClick={onZoomIn} style={segmentBtnStyle(false)} title="Perbesar">
            <ZoomIn size={13} />
          </button>
          <button onClick={onFitHeight} style={segmentBtnStyle(false)} title="Tinggi Penuh">
            <Maximize2 size={12} /> Fit
          </button>
        </div>

        {/* Canvas Size Preset */}
        <select
          title="Ukuran Kanvas"
          value={
            CANVAS_SIZE_PRESETS.some(
              (s) => s.w === activePage.width && s.h === activePage.height
            )
              ? `${activePage.width}x${activePage.height}`
              : 'custom'
          }
          onChange={(e) => {
            const found = CANVAS_SIZE_PRESETS.find((s) => `${s.w}x${s.h}` === e.target.value);
            if (found) onResizePage(found.w, found.h);
          }}
          style={{
            height: 30,
            padding: '0 8px',
            borderRadius: 7,
            border: '1px solid var(--border)',
            background: 'var(--bg-panel-alt)',
            color: 'var(--text-main)',
            fontSize: 11.5,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {CANVAS_SIZE_PRESETS.map((s) => (
            <option key={s.id} value={`${s.w}x${s.h}`}>
              {s.label}
            </option>
          ))}
          <option value="custom">
            Custom ({activePage.width}×{activePage.height})
          </option>
        </select>
      </div>

      {/* Right File & Export Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <input
          ref={loadInputRef}
          type="file"
          accept=".json,.phycomic.json,.comiclife"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) onOpenFile(f);
          }}
          style={{ display: 'none' }}
        />
        <button
          onClick={onNewProject}
          style={toolBtnStyle(false)}
          title="Buat Proyek Baru"
        >
          <FilePlus2 size={13} /> Baru
        </button>
        <button
          onClick={() => loadInputRef.current?.click()}
          style={toolBtnStyle(false)}
          title="Buka .phycomic.json atau Import .comiclife"
        >
          <FolderOpen size={13} /> Buka
        </button>
        <button onClick={onSave} style={toolBtnStyle(false)} title="Simpan proyek (.phycomic.json)">
          <Save size={13} /> Simpan
        </button>
        <button
          onClick={onExportPng}
          disabled={exporting}
          style={{
            ...toolBtnStyle(false),
            background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
            color: '#111',
            fontWeight: 700,
            border: 'none',
            boxShadow: '0 2px 8px rgba(245, 158, 11, 0.28)',
          }}
        >
          <Download size={13} /> Export PNG
        </button>
        <button
          onClick={onExportVideo}
          disabled={exporting || videoProgress !== null}
          style={{
            ...toolBtnStyle(videoProgress !== null),
            borderColor: '#38bdf8',
            color: '#7dd3fc',
          }}
          title="Export animasi halaman menjadi file video .webm"
        >
          <Film size={13} /> {videoProgress !== null ? `${videoProgress}%` : 'Video'}
        </button>
        <button onClick={onPrintPdf} disabled={exporting} style={toolBtnStyle(false)} title="Cetak / Simpan PDF">
          <Printer size={13} /> PDF
        </button>
      </div>
    </header>
  );
};

const segmentGroupStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 2,
  padding: 2,
  borderRadius: 8,
  background: '#13161d',
  border: '1px solid var(--border)',
};

const segmentBtnStyle = (active: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  height: 26,
  padding: '0 9px',
  borderRadius: 6,
  border: 'none',
  background: active ? 'var(--accent-soft)' : 'transparent',
  color: active ? 'var(--accent)' : 'var(--text-muted)',
  cursor: 'pointer',
  fontSize: 11.5,
  fontWeight: 600,
});

export const toolBtnStyle = (active: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  height: 30,
  padding: '0 10px',
  borderRadius: 7,
  border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
  background: active ? 'var(--accent-soft)' : 'var(--bg-panel-alt)',
  color: active ? 'var(--accent)' : 'var(--text-main)',
  cursor: 'pointer',
  fontSize: 11.5,
  fontWeight: 600,
});
