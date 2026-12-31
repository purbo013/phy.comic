import React, { useRef } from 'react';
import {
  BookOpen,
  Download,
  FolderOpen,
  Hand,
  Maximize2,
  MousePointer,
  Printer,
  Save,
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
  zoom: number;
  exporting: boolean;
  onSetPanImageMode: (v: boolean) => void;
  onSetPanelEditMode: (m: 'resize' | 'reshape') => void;
  onSetSfxEditMode: (m: 'resize' | 'warp') => void;
  onUndo: () => void;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onFitHeight: () => void;
  onResizePage: (w: number, h: number) => void;
  onOpenFile: (file: File) => void;
  onSave: () => void;
  onExportPng: () => void;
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
  zoom,
  exporting,
  onSetPanImageMode,
  onSetPanelEditMode,
  onSetSfxEditMode,
  onUndo,
  onZoomOut,
  onZoomIn,
  onFitHeight,
  onResizePage,
  onOpenFile,
  onSave,
  onExportPng,
  onPrintPdf,
}) => {
  const loadInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header
      style={{
        height: 50,
        background: 'var(--bg-panel)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 14px',
        gap: 12,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 7,
            background: 'var(--accent)',
            color: '#111',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 900,
          }}
        >
          <BookOpen size={17} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13 }}>PhyComic Studio</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{projectTitle}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          onClick={() => onSetPanImageMode(false)}
          style={toolBtnStyle(!panImageMode)}
          title="Mode Pilih & Geser Elemen"
        >
          <MousePointer size={14} /> Pilih
        </button>
        <button
          onClick={() => onSetPanImageMode(true)}
          style={toolBtnStyle(panImageMode)}
          title="Mode Geser Foto di Dalam Panel (atau tahan Alt)"
        >
          <Hand size={14} /> Geser Foto
        </button>

        {selection?.type === 'panel' && (
          <>
            <div style={dividerStyle} />
            <button
              onClick={() => onSetPanelEditMode('resize')}
              style={toolBtnStyle(panelEditMode === 'resize')}
            >
              Resize Panel
            </button>
            <button
              onClick={() => onSetPanelEditMode('reshape')}
              style={toolBtnStyle(panelEditMode === 'reshape')}
            >
              Tarik Sudut Panel
            </button>
          </>
        )}

        {selection?.type === 'lettering' && (
          <>
            <div style={dividerStyle} />
            <button
              onClick={() => onSetSfxEditMode('resize')}
              style={toolBtnStyle(sfxEditMode === 'resize')}
            >
              Resize Normal
            </button>
            <button
              onClick={() => onSetSfxEditMode('warp')}
              style={toolBtnStyle(sfxEditMode === 'warp')}
            >
              Tarik Sudut Bebas
            </button>
          </>
        )}

        <div style={dividerStyle} />

        <button
          onClick={onUndo}
          disabled={!canUndo}
          style={{ ...toolBtnStyle(false), opacity: canUndo ? 1 : 0.4 }}
          title="Undo"
        >
          <Undo2 size={14} /> Undo
        </button>

        <div style={dividerStyle} />

        <button onClick={onZoomOut} style={toolBtnStyle(false)} title="Perkecil">
          <ZoomOut size={14} />
        </button>
        <span style={{ fontSize: 12, minWidth: 44, textAlign: 'center', fontWeight: 600 }}>
          {Math.round(zoom * 100)}%
        </span>
        <button onClick={onZoomIn} style={toolBtnStyle(false)} title="Perbesar">
          <ZoomIn size={14} />
        </button>
        <button onClick={onFitHeight} style={toolBtnStyle(false)} title="Tinggi Penuh">
          <Maximize2 size={13} /> Fit
        </button>

        <div style={dividerStyle} />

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
            padding: '5px 8px',
            borderRadius: 6,
            border: '1px solid var(--border)',
            background: 'var(--bg-panel-alt)',
            color: 'var(--text-main)',
            fontSize: 12,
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
          onClick={() => loadInputRef.current?.click()}
          style={toolBtnStyle(false)}
          title="Buka .phycomic.json atau Import .comiclife"
        >
          <FolderOpen size={14} /> Buka / .comiclife
        </button>
        <button onClick={onSave} style={toolBtnStyle(false)}>
          <Save size={14} /> Simpan
        </button>
        <button
          onClick={onExportPng}
          disabled={exporting}
          style={{
            ...toolBtnStyle(false),
            background: 'var(--accent)',
            color: '#111',
            fontWeight: 700,
            border: 'none',
          }}
        >
          <Download size={14} /> Export PNG
        </button>
        <button onClick={onPrintPdf} disabled={exporting} style={toolBtnStyle(false)}>
          <Printer size={14} /> PDF
        </button>
      </div>
    </header>
  );
};

const dividerStyle: React.CSSProperties = {
  width: 1,
  height: 22,
  background: 'var(--border)',
  margin: '0 4px',
};

export const toolBtnStyle = (active: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  padding: '6px 10px',
  borderRadius: 6,
  border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
  background: active ? 'rgba(245,158,11,0.16)' : 'var(--bg-panel-alt)',
  color: active ? 'var(--accent)' : 'var(--text-main)',
  cursor: 'pointer',
  fontSize: 12,
  fontWeight: 600,
});
