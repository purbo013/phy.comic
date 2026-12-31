import { useCallback, useEffect, useRef, useState } from 'react';
import { ComicCanvas } from './components/ComicCanvas';
import { FloatingCropBar } from './components/FloatingCropBar';
import { InspectorPanel } from './components/InspectorPanel';
import { LeftSidebar } from './components/LeftSidebar';
import { TopToolbar } from './components/TopToolbar';
import { useComicProject } from './hooks/useComicProject';
import { exportPageAsVideo } from './utils/animationEngine';
import {
  exportPageAsPng,
  loadProjectFile,
  printProjectAsPdf,
  saveProjectJson,
} from './utils/projectIO';

export function App() {
  const store = useComicProject();
  const [zoom, setZoom] = useState<number>(0.68);
  const [panImageMode, setPanImageMode] = useState<boolean>(false);
  const [sfxEditMode, setSfxEditMode] = useState<'resize' | 'warp'>('resize');
  const [panelEditMode, setPanelEditMode] = useState<'resize' | 'reshape'>('resize');
  const [exporting, setExporting] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playTimeSec, setPlayTimeSec] = useState<number | null>(null);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      setPlayTimeSec(null);
      return;
    }
    let rafId = 0;
    const totalSec = Math.max(2, store.activePage.durationSec ?? 5);
    const start = performance.now();
    const tick = () => {
      const elapsed = ((performance.now() - start) / 1000) % totalSec;
      setPlayTimeSec(elapsed);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, store.activePage.durationSec]);

  const fitToHeight = useCallback(() => {
    const el = mainRef.current;
    if (!el) return;
    const availH = Math.max(200, el.clientHeight - 24);
    const nextZoom = Math.max(
      0.35,
      Math.min(2.5, +(availH / store.activePage.height).toFixed(3))
    );
    setZoom(nextZoom);
  }, [store.activePage.height]);

  useEffect(() => {
    fitToHeight();
    window.addEventListener('resize', fitToHeight);
    return () => window.removeEventListener('resize', fitToHeight);
  }, [fitToHeight]);

  // Global keyboard shortcuts (Ctrl+Z/Y, Ctrl+D, Delete, Arrow nudge, Esc, Space Play)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) store.handleRedo();
        else store.handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        store.handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        store.handleDuplicateSelected();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (store.selection) {
          e.preventDefault();
          store.handleDeleteSelected();
        }
      } else if (e.key === 'Escape') {
        store.setSelection(null);
        setIsPlaying(false);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (
        store.selection &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        if (e.key === 'ArrowUp') store.handleNudgeSelected(0, -step);
        else if (e.key === 'ArrowDown') store.handleNudgeSelected(0, step);
        else if (e.key === 'ArrowLeft') store.handleNudgeSelected(-step, 0);
        else if (e.key === 'ArrowRight') store.handleNudgeSelected(step, 0);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [store]);

  const handleOpenFile = async (file: File) => {
    try {
      const { project: loaded, warnings } = await loadProjectFile(file);
      store.replaceProject(loaded);
      if (warnings.length > 0) {
        alert(
          `Berhasil mengimpor ${loaded.pages.length} halaman!\n\nCatatan:\n- ${warnings.join('\n- ')}`
        );
      }
    } catch (err) {
      alert(`Gagal membuka file: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleExportPng = async () => {
    setExporting(true);
    try {
      await exportPageAsPng(store.project.title, store.activePage);
    } finally {
      setExporting(false);
    }
  };

  const handleExportVideo = async () => {
    setIsPlaying(false);
    setVideoProgress(0);
    try {
      await exportPageAsVideo(store.project.title, store.activePage, (pct) =>
        setVideoProgress(pct)
      );
    } catch (err) {
      alert(`Gagal export video: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setVideoProgress(null);
    }
  };

  const handlePrintPdf = async () => {
    setExporting(true);
    try {
      await printProjectAsPdf(store.project);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw' }}>
      <TopToolbar
        projectTitle={store.project.title}
        activePage={store.activePage}
        selection={store.selection}
        panImageMode={panImageMode}
        panelEditMode={panelEditMode}
        sfxEditMode={sfxEditMode}
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        zoom={zoom}
        exporting={exporting}
        isPlaying={isPlaying}
        videoProgress={videoProgress}
        onSetPanImageMode={setPanImageMode}
        onSetPanelEditMode={setPanelEditMode}
        onSetSfxEditMode={setSfxEditMode}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onNewProject={store.handleNewProject}
        onUndo={store.handleUndo}
        onRedo={store.handleRedo}
        onZoomOut={() => setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))}
        onZoomIn={() => setZoom((z) => Math.min(2.5, +(z + 0.1).toFixed(2)))}
        onFitHeight={fitToHeight}
        onResizePage={(w, h) =>
          store.updateActivePage((prev) => ({ ...prev, width: w, height: h }))
        }
        onOpenFile={handleOpenFile}
        onSave={() => saveProjectJson(store.project)}
        onExportPng={handleExportPng}
        onExportVideo={handleExportVideo}
        onPrintPdf={handlePrintPdf}
      />

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <LeftSidebar
          pages={store.project.pages}
          activePageId={store.activePage.id}
          letteringStyles={store.allLetteringStyles}
          canSaveStyle={
            store.selection?.type === 'lettering' || store.selection?.type === 'balloon'
          }
          onSelectPage={(id) => {
            store.setActivePageId(id);
            store.setSelection(null);
          }}
          onAddPage={store.handleAddPage}
          onDuplicatePage={store.handleDuplicatePage}
          onDeletePage={store.handleDeletePage}
          onApplyLayout={store.handleApplyLayout}
          onAddCustomGrid={store.handleAddCustomGrid}
          onAddEmptyPanel={store.handleAddEmptyPanel}
          onAddBalloon={store.handleAddBalloon}
          onAddLettering={store.handleAddLettering}
          onApplyStyle={store.handleApplyLetteringStyle}
          onSaveCurrentStyle={store.handleSaveCurrentStyle}
          onDeleteCustomStyle={store.handleDeleteCustomStyle}
        />

        <main
          ref={mainRef}
          className="studio-canvas-area"
          style={{
            position: 'relative',
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 16,
          }}
        >
          <ComicCanvas
            page={store.activePage}
            zoom={zoom}
            selection={store.selection}
            panImageMode={panImageMode}
            sfxEditMode={sfxEditMode}
            panelEditMode={panelEditMode}
            playTimeSec={playTimeSec}
            onToggleSfxEditMode={() =>
              setSfxEditMode((m) => (m === 'resize' ? 'warp' : 'resize'))
            }
            onTogglePanelEditMode={() =>
              setPanelEditMode((m) => (m === 'resize' ? 'reshape' : 'resize'))
            }
            onSelect={store.setSelection}
            onUpdatePage={store.updateActivePage}
            onDropImageOnPanel={store.handleDropImageOnPanel}
          />

          {store.selectedPanelWithImage && (
            <FloatingCropBar
              panel={store.selectedPanelWithImage}
              onChangeScale={(nextScale, recordHistory) => {
                const targetId = store.selectedPanelWithImage!.id;
                store.updateActivePage(
                  (prev) => ({
                    ...prev,
                    panels: prev.panels.map((p) =>
                      p.id === targetId && p.image
                        ? { ...p, image: { ...p.image, scale: nextScale } }
                        : p
                    ),
                  }),
                  recordHistory
                );
              }}
              onReset={() => {
                const targetId = store.selectedPanelWithImage!.id;
                store.updateActivePage((prev) => ({
                  ...prev,
                  panels: prev.panels.map((p) =>
                    p.id === targetId && p.image
                      ? {
                          ...p,
                          image: { ...p.image, offsetX: 0, offsetY: 0, scale: 1, rotation: 0 },
                        }
                      : p
                  ),
                }));
              }}
            />
          )}
        </main>

        <InspectorPanel
          projectTitle={store.project.title}
          page={store.activePage}
          selection={store.selection}
          projectImages={store.projectImages}
          onChangeTitle={(title) =>
            store.commitProject((prev) => ({ ...prev, title }), false)
          }
          onUpdatePage={(updater) => store.updateActivePage(updater, true)}
          onClearSelection={() => store.setSelection(null)}
          onDuplicateSelected={store.handleDuplicateSelected}
          onReorderSelected={store.handleReorderSelected}
          onSplitPanel={store.handleSplitPanel}
        />
      </div>

      {/* Bottom Studio Status Bar */}
      <footer
        style={{
          height: 26,
          background: '#14171f',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          fontSize: 11,
          color: 'var(--text-muted)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span>
            Kanvas: <strong style={{ color: 'var(--text-main)' }}>{store.activePage.width}×{store.activePage.height}px</strong>
          </span>
          <span>
            {store.activePage.panels.length} Panel • {store.activePage.balloons.length} Balon • {store.activePage.letterings.length} SFX
          </span>
          <span style={{ color: store.autoSaveStatus === 'saved' ? '#34d399' : '#fbbf24' }}>
            {store.autoSaveStatus === 'saved'
              ? '● Tersimpan otomatis'
              : '● Foto besar — gunakan tombol Simpan'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>Double-klik teks untuk edit cepat</span>
          <span>•</span>
          <span>Del: Hapus</span>
          <span>•</span>
          <span>Ctrl+Z/Y: Undo/Redo</span>
          <span>•</span>
          <span>Ctrl+D: Duplikat</span>
          <span>•</span>
          <span>Space: Play</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
