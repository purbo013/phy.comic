import { useEffect, useMemo, useState } from 'react';
import { createBalloonFromPreset } from '../data/balloonFactory';
import {
  buildPanelsFromPreset,
  createBlankPage,
  createStarterPage,
  LayoutPreset,
  uid,
} from '../data/layouts';
import {
  LETTERING_STYLES,
  LetteringStylePreset,
} from '../data/letteringStyles';
import { SFX_PRESETS, SfxPreset } from '../data/sfxPresets';
import {
  BalloonKind,
  ComicPage,
  ComicPanel,
  ComicProject,
  SelectionTarget,
} from '../types/comic';

const CUSTOM_STYLES_KEY = 'phycomic_custom_styles';
const AUTOSAVE_KEY = 'phycomic_autosave_v1';

export function useComicProject() {
  const [project, setProject] = useState<ComicProject>(() => {
    try {
      const saved = localStorage.getItem(AUTOSAVE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ComicProject;
        if (parsed?.pages?.length) return parsed;
      }
    } catch {
      // fallback to starter page
    }
    return {
      title: 'Komik Baru Saya',
      pages: [createStarterPage()],
    };
  });
  const [history, setHistory] = useState<ComicProject[]>([]);
  const [future, setFuture] = useState<ComicProject[]>([]);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'skipped'>('saved');
  const [activePageId, setActivePageId] = useState<string>(() => project.pages[0].id);
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [customStyles, setCustomStyles] = useState<LetteringStylePreset[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_STYLES_KEY);
      return raw ? (JSON.parse(raw) as LetteringStylePreset[]) : [];
    } catch {
      return [];
    }
  });

  // Debounced auto-save to localStorage (gracefully skips if large base64 photos exceed quota)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(project));
        setAutoSaveStatus('saved');
      } catch {
        setAutoSaveStatus('skipped');
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [project]);

  const activePage =
    project.pages.find((p) => p.id === activePageId) ?? project.pages[0];

  const selectedPanelWithImage = useMemo(
    () =>
      selection?.type === 'panel'
        ? activePage.panels.find((p) => p.id === selection.id && p.image)
        : undefined,
    [selection, activePage.panels]
  );

  const projectImages = useMemo(
    () =>
      Array.from(
        new Set(
          project.pages
            .flatMap((pg) => pg.panels.map((p) => p.image?.src))
            .filter((s): s is string => Boolean(s))
        )
      ),
    [project.pages]
  );

  const allLetteringStyles = useMemo(
    () => [...customStyles, ...LETTERING_STYLES],
    [customStyles]
  );

  const commitProject = (
    updater: (prev: ComicProject) => ComicProject,
    recordHistory = true
  ) => {
    setProject((prev) => {
      if (recordHistory) {
        setHistory((h) => [...h.slice(-29), prev]);
        setFuture([]);
      }
      return updater(prev);
    });
  };

  const replaceProject = (next: ComicProject) => {
    setProject(next);
    setActivePageId(next.pages[0].id);
    setSelection(null);
    setHistory([]);
    setFuture([]);
  };

  const handleNewProject = () => {
    if (!window.confirm('Buat proyek komik baru? Perubahan yang belum disimpan ke file akan direset.')) {
      return;
    }
    const fresh: ComicProject = {
      title: 'Komik Baru Saya',
      pages: [createStarterPage()],
    };
    replaceProject(fresh);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [project, ...f.slice(0, 29)]);
    setProject(last);
    if (!last.pages.some((p) => p.id === activePageId)) {
      setActivePageId(last.pages[0].id);
    }
    setSelection(null);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h.slice(-29), project]);
    setProject(next);
    if (!next.pages.some((p) => p.id === activePageId)) {
      setActivePageId(next.pages[0].id);
    }
    setSelection(null);
  };

  const handleDeleteSelected = () => {
    if (!selection) return;
    if (selection.type === 'panel') {
      updateActivePage((prev) => ({
        ...prev,
        panels: prev.panels.filter((p) => p.id !== selection.id),
      }));
    } else if (selection.type === 'balloon') {
      updateActivePage((prev) => ({
        ...prev,
        balloons: prev.balloons.filter((b) => b.id !== selection.id),
      }));
    } else if (selection.type === 'lettering') {
      updateActivePage((prev) => ({
        ...prev,
        letterings: prev.letterings.filter((s) => s.id !== selection.id),
      }));
    }
    setSelection(null);
  };

  const handleNudgeSelected = (dx: number, dy: number) => {
    if (!selection) return;
    updateActivePage((prev) => {
      if (selection.type === 'panel') {
        return {
          ...prev,
          panels: prev.panels.map((p) =>
            p.id === selection.id ? { ...p, x: p.x + dx, y: p.y + dy } : p
          ),
        };
      }
      if (selection.type === 'balloon') {
        return {
          ...prev,
          balloons: prev.balloons.map((b) =>
            b.id === selection.id
              ? {
                  ...b,
                  x: b.x + dx,
                  y: b.y + dy,
                  tailX: b.tailX + dx,
                  tailY: b.tailY + dy,
                  extraTails: b.extraTails?.map((et) => ({
                    ...et,
                    x: et.x + dx,
                    y: et.y + dy,
                  })),
                }
              : b
          ),
        };
      }
      return {
        ...prev,
        letterings: prev.letterings.map((s) =>
          s.id === selection.id ? { ...s, x: s.x + dx, y: s.y + dy } : s
        ),
      };
    }, false);
  };

  const updateActivePage = (
    updater: (prev: ComicPage) => ComicPage,
    recordHistory = true
  ) => {
    commitProject(
      (prev) => ({
        ...prev,
        pages: prev.pages.map((p) => (p.id === activePage.id ? updater(p) : p)),
      }),
      recordHistory
    );
  };

  const handleApplyLayout = (preset: LayoutPreset) => {
    const newPanels = buildPanelsFromPreset(preset, activePage.width, activePage.height);
    updateActivePage((prev) => {
      const existingImages = prev.panels.map((p) => p.image).filter(Boolean);
      const merged = newPanels.map((panel, i) =>
        existingImages[i] ? { ...panel, image: existingImages[i] } : panel
      );
      return { ...prev, panels: merged };
    });
    setSelection(null);
  };

  const handleAddCustomGrid = (
    cols: number,
    rows: number,
    gutter: number,
    replace: boolean
  ) => {
    const margin = 36;
    const innerW = activePage.width - margin * 2;
    const innerH = activePage.height - margin * 2;
    const cellW = Math.max(40, Math.floor((innerW - gutter * (cols - 1)) / cols));
    const cellH = Math.max(40, Math.floor((innerH - gutter * (rows - 1)) / rows));

    const created: ComicPanel[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        created.push({
          id: uid('panel'),
          x: margin + c * (cellW + gutter),
          y: margin + r * (cellH + gutter),
          width: cellW,
          height: cellH,
          borderColor: '#111111',
          borderWidth: 5,
          cornerRadius: 4,
          backgroundColor: '#e9edf5',
          filter: { preset: 'none', intensity: 75, brightness: 0, contrast: 0 },
        });
      }
    }

    updateActivePage((prev) => ({
      ...prev,
      panels: replace ? created : [...prev.panels, ...created],
    }));
    if (created[0]) setSelection({ type: 'panel', id: created[0].id });
  };

  const handleSplitPanel = (dir: 'v' | 'h') => {
    if (selection?.type !== 'panel') return;
    const src = activePage.panels.find((p) => p.id === selection.id);
    if (!src) return;
    const gap = 14;
    const secondId = uid('panel');
    if (dir === 'v') {
      const halfW = Math.max(40, Math.floor((src.width - gap) / 2));
      const p1 = { ...src, width: halfW };
      const p2 = {
        ...JSON.parse(JSON.stringify(src)),
        id: secondId,
        x: src.x + halfW + gap,
        width: src.width - halfW - gap,
      };
      updateActivePage((prev) => ({
        ...prev,
        panels: prev.panels.flatMap((p) => (p.id === src.id ? [p1, p2] : [p])),
      }));
    } else {
      const halfH = Math.max(40, Math.floor((src.height - gap) / 2));
      const p1 = { ...src, height: halfH };
      const p2 = {
        ...JSON.parse(JSON.stringify(src)),
        id: secondId,
        y: src.y + halfH + gap,
        height: src.height - halfH - gap,
      };
      updateActivePage((prev) => ({
        ...prev,
        panels: prev.panels.flatMap((p) => (p.id === src.id ? [p1, p2] : [p])),
      }));
    }
  };

  const handleAddEmptyPanel = () => {
    const id = uid('panel');
    updateActivePage((prev) => ({
      ...prev,
      panels: [
        ...prev.panels,
        {
          id,
          x: 160,
          y: 220,
          width: 260,
          height: 220,
          borderColor: '#111111',
          borderWidth: 5,
          cornerRadius: 4,
          backgroundColor: '#e9edf5',
          filter: { preset: 'none', intensity: 75, brightness: 0, contrast: 0 },
        },
      ],
    }));
    setSelection({ type: 'panel', id });
  };

  const handleAddBalloon = (kind: BalloonKind, stylePreset?: string) => {
    const balloon = createBalloonFromPreset(kind, stylePreset);
    updateActivePage((prev) => ({ ...prev, balloons: [...prev.balloons, balloon] }));
    setSelection({ type: 'balloon', id: balloon.id });
  };

  const handleAddLettering = (presetInput?: SfxPreset | string) => {
    const preset: SfxPreset =
      typeof presetInput === 'string'
        ? { ...SFX_PRESETS[0], text: presetInput }
        : presetInput && typeof presetInput.text === 'string'
        ? presetInput
        : SFX_PRESETS[0];
    const id = uid('sfx');
    updateActivePage((prev) => ({
      ...prev,
      letterings: [
        ...prev.letterings,
        {
          id,
          text: String(preset.text),
          x: 400,
          y: 520,
          fontSize: preset.fontSize,
          rotation: preset.rotation,
          skewX: preset.skewX,
          fontFamily: preset.fontFamily,
          fillColor: preset.fillColor,
          gradientEnd: preset.gradientEnd,
          strokeColor: preset.strokeColor,
          strokeWidth: 8,
          shadowColor: preset.shadowColor,
        },
      ],
    }));
    setSelection({ type: 'lettering', id });
  };

  const handleApplyLetteringStyle = (st: LetteringStylePreset) => {
    if (selection?.type === 'lettering') {
      updateActivePage((prev) => ({
        ...prev,
        letterings: prev.letterings.map((s) =>
          s.id === selection.id
            ? {
                ...s,
                fontFamily: st.fontFamily,
                fontItalic: st.fontItalic,
                skewX: st.skewX,
                fillType: st.fillType,
                fillColor: st.fillColor,
                gradientEnd: st.gradientEnd,
                fillGradientAngle: st.fillGradientAngle,
                strokeColor: st.strokeColor,
                strokeWidth: st.strokeWidth,
                outlines: st.outlines,
                outerStrokeColor: st.outerStrokeColor,
                shadowColor: st.shadow.color,
                shadow: { ...st.shadow },
              }
            : s
        ),
      }));
    } else if (selection?.type === 'balloon') {
      updateActivePage((prev) => ({
        ...prev,
        balloons: prev.balloons.map((b) =>
          b.id === selection.id
            ? {
                ...b,
                fontFamily: st.fontFamily,
                fontItalic: st.fontItalic,
                textFillType: st.fillType === 'color' ? 'color' : 'gradient',
                textColor: st.fillColor,
                textGradientEnd: st.gradientEnd,
                textGradientAngle: st.fillGradientAngle,
                textStrokeColor: st.strokeColor,
                textStrokeWidth: Math.min(6, Math.round(st.strokeWidth * 0.7)),
              }
            : b
        ),
      }));
    } else {
      const id = uid('sfx');
      updateActivePage((prev) => ({
        ...prev,
        letterings: [
          ...prev.letterings,
          {
            id,
            text: 'ABC!',
            x: 400,
            y: 520,
            fontSize: 72,
            rotation: -6,
            skewX: st.skewX,
            fontFamily: st.fontFamily,
            fontItalic: st.fontItalic,
            fillType: st.fillType,
            fillColor: st.fillColor,
            gradientEnd: st.gradientEnd,
            fillGradientAngle: st.fillGradientAngle,
            strokeColor: st.strokeColor,
            strokeWidth: st.strokeWidth,
            outlines: st.outlines,
            outerStrokeColor: st.outerStrokeColor,
            shadowColor: st.shadow.color,
            shadow: { ...st.shadow },
          },
        ],
      }));
      setSelection({ type: 'lettering', id });
    }
  };

  const handleSaveCurrentStyle = () => {
    const sfx =
      selection?.type === 'lettering'
        ? activePage.letterings.find((s) => s.id === selection.id)
        : undefined;
    const balloon =
      selection?.type === 'balloon'
        ? activePage.balloons.find((b) => b.id === selection.id)
        : undefined;
    if (!sfx && !balloon) return;

    const name = window.prompt('Nama style racikan Anda:', `Style Saya ${customStyles.length + 1}`);
    if (!name?.trim()) return;

    const newStyle: LetteringStylePreset = sfx
      ? {
          id: uid('style'),
          name: name.trim(),
          custom: true,
          fontFamily: sfx.fontFamily,
          fontItalic: sfx.fontItalic,
          skewX: sfx.skewX,
          fillType: sfx.fillType ?? 'gradient',
          fillColor: sfx.fillColor,
          gradientEnd: sfx.gradientEnd,
          fillGradientAngle: sfx.fillGradientAngle ?? 180,
          strokeColor: sfx.strokeColor,
          strokeWidth: sfx.strokeWidth,
          outlines: sfx.outlines ?? 1,
          outerStrokeColor: sfx.outerStrokeColor ?? '#ffffff',
          shadow: sfx.shadow
            ? { ...sfx.shadow }
            : { enabled: true, color: sfx.shadowColor || '#000000', offsetX: 4, offsetY: 5, blur: 0, opacity: 80 },
        }
      : {
          id: uid('style'),
          name: name.trim(),
          custom: true,
          fontFamily: balloon!.fontFamily,
          fontItalic: balloon!.fontItalic,
          skewX: 0,
          fillType: balloon!.textFillType ?? 'color',
          fillColor: balloon!.textColor,
          gradientEnd: balloon!.textGradientEnd ?? balloon!.textColor,
          fillGradientAngle: balloon!.textGradientAngle ?? 180,
          strokeColor: balloon!.textStrokeColor ?? '#111111',
          strokeWidth: balloon!.textStrokeWidth ?? 4,
          outlines: 1,
          outerStrokeColor: '#ffffff',
          shadow: { enabled: true, color: '#000000', offsetX: 3, offsetY: 4, blur: 0, opacity: 60 },
        };

    const next = [newStyle, ...customStyles];
    setCustomStyles(next);
    try {
      localStorage.setItem(CUSTOM_STYLES_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleDeleteCustomStyle = (id: string) => {
    const next = customStyles.filter((s) => s.id !== id);
    setCustomStyles(next);
    try {
      localStorage.setItem(CUSTOM_STYLES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleDropImageOnPanel = (panelId: string, dataUrl: string) => {
    updateActivePage((prev) => ({
      ...prev,
      panels: prev.panels.map((p) =>
        p.id === panelId
          ? { ...p, image: { src: dataUrl, offsetX: 0, offsetY: 0, scale: 1, rotation: 0 } }
          : p
      ),
    }));
    setSelection({ type: 'panel', id: panelId });
  };

  const handleAddPage = () => {
    const newPage = createBlankPage(project.pages.length + 1);
    commitProject((prev) => ({ ...prev, pages: [...prev.pages, newPage] }));
    setActivePageId(newPage.id);
    setSelection(null);
  };

  const handleDuplicatePage = (id: string) => {
    const src = project.pages.find((p) => p.id === id);
    if (!src) return;
    const copy: ComicPage = {
      ...JSON.parse(JSON.stringify(src)),
      id: uid('page'),
      name: `${src.name} (Salinan)`,
    };
    commitProject((prev) => ({ ...prev, pages: [...prev.pages, copy] }));
    setActivePageId(copy.id);
  };

  const handleDeletePage = (id: string) => {
    if (project.pages.length <= 1) return;
    const nextPages = project.pages.filter((p) => p.id !== id);
    commitProject((prev) => ({ ...prev, pages: nextPages }));
    if (activePageId === id) {
      setActivePageId(nextPages[0].id);
      setSelection(null);
    }
  };

  const handleDuplicateSelected = () => {
    if (!selection) return;
    if (selection.type === 'panel') {
      const src = activePage.panels.find((p) => p.id === selection.id);
      if (!src) return;
      const copy = { ...JSON.parse(JSON.stringify(src)), id: uid('panel'), x: src.x + 24, y: src.y + 24 };
      updateActivePage((prev) => ({ ...prev, panels: [...prev.panels, copy] }));
      setSelection({ type: 'panel', id: copy.id });
    } else if (selection.type === 'balloon') {
      const src = activePage.balloons.find((b) => b.id === selection.id);
      if (!src) return;
      const copy = {
        ...JSON.parse(JSON.stringify(src)),
        id: uid('balloon'),
        x: src.x + 24,
        y: src.y + 24,
        tailX: src.tailX + 24,
        tailY: src.tailY + 24,
      };
      updateActivePage((prev) => ({ ...prev, balloons: [...prev.balloons, copy] }));
      setSelection({ type: 'balloon', id: copy.id });
    } else if (selection.type === 'lettering') {
      const src = activePage.letterings.find((s) => s.id === selection.id);
      if (!src) return;
      const copy = { ...JSON.parse(JSON.stringify(src)), id: uid('sfx'), x: src.x + 24, y: src.y + 24 };
      updateActivePage((prev) => ({ ...prev, letterings: [...prev.letterings, copy] }));
      setSelection({ type: 'lettering', id: copy.id });
    }
  };

  const handleReorderSelected = (dir: 'front' | 'forward' | 'backward' | 'back') => {
    if (!selection) return;
    const reorder = <T extends { id: string }>(arr: T[], id: string): T[] => {
      const idx = arr.findIndex((item) => item.id === id);
      if (idx === -1) return arr;
      const next = [...arr];
      const [item] = next.splice(idx, 1);
      if (dir === 'front') next.push(item);
      else if (dir === 'back') next.unshift(item);
      else if (dir === 'forward') next.splice(Math.min(next.length, idx + 1), 0, item);
      else if (dir === 'backward') next.splice(Math.max(0, idx - 1), 0, item);
      return next;
    };

    updateActivePage((prev) => {
      if (selection.type === 'panel') return { ...prev, panels: reorder(prev.panels, selection.id) };
      if (selection.type === 'balloon') return { ...prev, balloons: reorder(prev.balloons, selection.id) };
      return { ...prev, letterings: reorder(prev.letterings, selection.id) };
    });
  };

  return {
    project,
    activePage,
    selection,
    setSelection,
    setActivePageId,
    canUndo: history.length > 0,
    canRedo: future.length > 0,
    autoSaveStatus,
    selectedPanelWithImage,
    projectImages,
    allLetteringStyles,
    commitProject,
    replaceProject,
    updateActivePage,
    handleNewProject,
    handleUndo,
    handleRedo,
    handleDeleteSelected,
    handleNudgeSelected,
    handleApplyLayout,
    handleAddCustomGrid,
    handleSplitPanel,
    handleAddEmptyPanel,
    handleAddBalloon,
    handleAddLettering,
    handleApplyLetteringStyle,
    handleSaveCurrentStyle,
    handleDeleteCustomStyle,
    handleDropImageOnPanel,
    handleAddPage,
    handleDuplicatePage,
    handleDeletePage,
    handleDuplicateSelected,
    handleReorderSelected,
  };
}
