import React, { useEffect, useRef, useState } from 'react';
import { ComicPage, Point2D, SelectionTarget, WarpQuad } from '../types/comic';
import { drawAnimatedPageOnContext } from '../utils/animationEngine';
import { drawBalloonOnContext } from '../utils/balloonGeometry';
import { drawSelectionOverlay } from '../utils/canvasOverlays';
import {
  drawLetteringOnContext,
  drawPageBackground,
  drawPanelOnContext,
  getDefaultPanelPoints,
  getSfxQuad,
  preloadPageImages,
} from '../utils/renderPage';

interface ComicCanvasProps {
  page: ComicPage;
  zoom: number;
  selection: SelectionTarget;
  panImageMode: boolean;
  sfxEditMode: 'resize' | 'warp';
  panelEditMode: 'resize' | 'reshape';
  playTimeSec: number | null;
  onToggleSfxEditMode: () => void;
  onTogglePanelEditMode: () => void;
  onSelect: (target: SelectionTarget) => void;
  onUpdatePage: (updater: (prev: ComicPage) => ComicPage, recordHistory?: boolean) => void;
  onDropImageOnPanel: (panelId: string, dataUrl: string) => void;
}

type ResizeAnchor = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

type DragState =
  | {
      mode: 'move-panel' | 'resize-panel' | 'rotate-panel' | 'reshape-panel';
      id: string;
      anchor?: ResizeAnchor;
      vertexIdx?: number;
      origPoints?: Point2D[];
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      wasAlreadySelected?: boolean;
      moved?: boolean;
    }
  | {
      mode: 'pan-image';
      id: string;
      startX: number;
      startY: number;
      origOffX: number;
      origOffY: number;
    }
  | {
      mode:
        | 'move-balloon'
        | 'resize-balloon'
        | 'move-tail'
        | 'move-tail-curve'
        | 'move-extra-tail'
        | 'rotate-balloon';
      id: string;
      anchor?: ResizeAnchor;
      extraTailId?: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      origTailX: number;
      origTailY: number;
      origExtraTails?: Array<{ id: string; x: number; y: number; curve: number }>;
    }
  | {
      mode: 'move-sfx';
      id: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      wasAlreadySelected: boolean;
      moved: boolean;
    }
  | {
      mode: 'resize-sfx';
      id: string;
      cx: number;
      cy: number;
      origDist: number;
      origFontSize: number;
      origWarp?: WarpQuad;
    }
  | {
      mode: 'warp-sfx';
      id: string;
      corner: keyof WarpQuad;
      origQuad: WarpQuad;
      rotation: number;
      cx: number;
      cy: number;
    }
  | {
      mode: 'rotate-sfx';
      id: string;
      cx: number;
      cy: number;
    };

export const ComicCanvas: React.FC<ComicCanvasProps> = ({
  page,
  zoom,
  selection,
  panImageMode,
  sfxEditMode,
  panelEditMode,
  playTimeSec,
  onToggleSfxEditMode,
  onTogglePanelEditMode,
  onSelect,
  onUpdatePage,
  onDropImageOnPanel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedImages, setLoadedImages] = useState<Map<string, HTMLImageElement>>(new Map());
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverPanelId, setHoverPanelId] = useState<string | null>(null);
  const [inlineEdit, setInlineEdit] = useState<{
    type: 'balloon' | 'lettering';
    id: string;
    value: string;
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    preloadPageImages(page).then((map) => {
      if (active) setLoadedImages(map);
    });
    return () => {
      active = false;
    };
  }, [page]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = page.width * dpr;
    canvas.height = page.height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    if (playTimeSec !== null) {
      drawAnimatedPageOnContext(ctx, page, loadedImages, playTimeSec);
      ctx.restore();
      return;
    }

    // Page paper + gradient + texture
    drawPageBackground(ctx, page);

    // Panels
    for (const panel of page.panels) {
      drawPanelOnContext(ctx, panel, loadedImages.get(panel.id));
      if (hoverPanelId === panel.id) {
        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(panel.x + 2, panel.y + 2, panel.width - 4, panel.height - 4);
        ctx.restore();
      }
    }

    // Balloons
    for (const balloon of page.balloons) {
      drawBalloonOnContext(ctx, balloon);
    }

    // Lettering SFX
    for (const sfx of page.letterings) {
      drawLetteringOnContext(ctx, sfx);
    }

    // Selection overlay & handles
    drawSelectionOverlay(ctx, page, selection, panelEditMode, sfxEditMode);

    ctx.restore();
  }, [page, loadedImages, selection, hoverPanelId, sfxEditMode, panelEditMode, playTimeSec]);

  const toPageCoords = (e: React.MouseEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom,
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const { x, y } = toPageCoords(e);

    // 1. Check active selection handles first
    if (selection?.type === 'balloon') {
      const b = page.balloons.find((item) => item.id === selection.id);
      if (b) {
        const topMidX = b.x + b.width / 2;
        const topMidY = b.y - 29;
        if (Math.hypot(x - topMidX, y - topMidY) <= 12) {
          setDrag({
            mode: 'rotate-balloon',
            id: b.id,
            startX: x,
            startY: y,
            origX: b.x,
            origY: b.y,
            origW: b.width,
            origH: b.height,
            origTailX: b.tailX,
            origTailY: b.tailY,
          });
          return;
        }
        if (b.showTail && b.kind !== 'caption') {
          if (Math.hypot(x - b.tailX, y - b.tailY) <= 12) {
            setDrag({
              mode: 'move-tail',
              id: b.id,
              startX: x,
              startY: y,
              origX: b.x,
              origY: b.y,
              origW: b.width,
              origH: b.height,
              origTailX: b.tailX,
              origTailY: b.tailY,
            });
            return;
          }
          // Check extra tail tips
          for (const et of b.extraTails ?? []) {
            if (Math.hypot(x - et.x, y - et.y) <= 12) {
              setDrag({
                mode: 'move-extra-tail',
                id: b.id,
                extraTailId: et.id,
                startX: x,
                startY: y,
                origX: b.x,
                origY: b.y,
                origW: b.width,
                origH: b.height,
                origTailX: et.x,
                origTailY: et.y,
              });
              return;
            }
          }
          // Check red tail-curve handle
          const bcx = b.x + b.width / 2;
          const bcy = b.y + b.height / 2;
          const tAngle = Math.atan2(b.tailY - bcy, b.tailX - bcx);
          const perp = tAngle + Math.PI / 2;
          const curveVal = b.tailCurve ?? 18;
          const chx = (bcx + b.tailX) / 2 + Math.cos(perp) * (curveVal * 0.55);
          const chy = (bcy + b.tailY) / 2 + Math.sin(perp) * (curveVal * 0.55);
          if (Math.hypot(x - chx, y - chy) <= 11) {
            setDrag({
              mode: 'move-tail-curve',
              id: b.id,
              startX: x,
              startY: y,
              origX: b.x,
              origY: b.y,
              origW: b.width,
              origH: b.height,
              origTailX: b.tailX,
              origTailY: b.tailY,
            });
            return;
          }
        }
        // Check 8-point resize handles
        const anchors: Array<{ key: ResizeAnchor; hx: number; hy: number }> = [
          { key: 'nw', hx: b.x, hy: b.y },
          { key: 'n', hx: b.x + b.width / 2, hy: b.y },
          { key: 'ne', hx: b.x + b.width, hy: b.y },
          { key: 'e', hx: b.x + b.width, hy: b.y + b.height / 2 },
          { key: 'se', hx: b.x + b.width, hy: b.y + b.height },
          { key: 's', hx: b.x + b.width / 2, hy: b.y + b.height },
          { key: 'sw', hx: b.x, hy: b.y + b.height },
          { key: 'w', hx: b.x, hy: b.y + b.height / 2 },
        ];
        for (const a of anchors) {
          if (Math.hypot(x - a.hx, y - a.hy) <= 10) {
            setDrag({
              mode: 'resize-balloon',
              id: b.id,
              anchor: a.key,
              startX: x,
              startY: y,
              origX: b.x,
              origY: b.y,
              origW: b.width,
              origH: b.height,
              origTailX: b.tailX,
              origTailY: b.tailY,
            });
            return;
          }
        }
      }
    }

    if (selection?.type === 'panel') {
      const p = page.panels.find((item) => item.id === selection.id);
      if (p) {
        // Top rotation handle
        const topMidX = p.x + p.width / 2;
        const topMidY = p.y - 29;
        if (Math.hypot(x - topMidX, y - topMidY) <= 12) {
          setDrag({
            mode: 'rotate-panel',
            id: p.id,
            startX: x,
            startY: y,
            origX: p.x,
            origY: p.y,
            origW: p.width,
            origH: p.height,
          });
          return;
        }

        if (panelEditMode === 'reshape') {
          const pts = getDefaultPanelPoints(p);
          for (let vi = 0; vi < pts.length; vi++) {
            const vx = p.x + pts[vi].x * p.width;
            const vy = p.y + pts[vi].y * p.height;
            if (Math.hypot(x - vx, y - vy) <= 13) {
              setDrag({
                mode: 'reshape-panel',
                id: p.id,
                vertexIdx: vi,
                origPoints: pts.map((pt) => ({ ...pt })),
                startX: x,
                startY: y,
                origX: p.x,
                origY: p.y,
                origW: p.width,
                origH: p.height,
              });
              return;
            }
          }
        } else {
          const anchors: Array<{ key: ResizeAnchor; hx: number; hy: number }> = [
            { key: 'nw', hx: p.x, hy: p.y },
            { key: 'n', hx: p.x + p.width / 2, hy: p.y },
            { key: 'ne', hx: p.x + p.width, hy: p.y },
            { key: 'e', hx: p.x + p.width, hy: p.y + p.height / 2 },
            { key: 'se', hx: p.x + p.width, hy: p.y + p.height },
            { key: 's', hx: p.x + p.width / 2, hy: p.y + p.height },
            { key: 'sw', hx: p.x, hy: p.y + p.height },
            { key: 'w', hx: p.x, hy: p.y + p.height / 2 },
          ];
          for (const a of anchors) {
            if (Math.hypot(x - a.hx, y - a.hy) <= 11) {
              setDrag({
                mode: 'resize-panel',
                id: p.id,
                anchor: a.key,
                startX: x,
                startY: y,
                origX: p.x,
                origY: p.y,
                origW: p.width,
                origH: p.height,
              });
              return;
            }
          }
        }
      }
    }

    if (selection?.type === 'lettering') {
      const s = page.letterings.find((item) => item.id === selection.id);
      if (s) {
        const quad = getSfxQuad(s);
        const rad = (-s.rotation * Math.PI) / 180;
        const dx = x - s.x;
        const dy = y - s.y;
        const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const ly = dx * Math.sin(rad) + dy * Math.cos(rad);

        // Check top rotation handle
        const topMidX = (quad.tl.x + quad.tr.x) / 2;
        const topMidY = Math.min(quad.tl.y, quad.tr.y) - 28;
        if (Math.hypot(lx - topMidX, ly - topMidY) <= 13) {
          setDrag({ mode: 'rotate-sfx', id: s.id, cx: s.x, cy: s.y });
          return;
        }

        // Check 4 corner handles (Resize Normal vs Free Corner Warp)
        for (const corner of ['tl', 'tr', 'br', 'bl'] as const) {
          const pt = quad[corner];
          if (Math.hypot(lx - pt.x, ly - pt.y) <= 13) {
            if (sfxEditMode === 'resize') {
              setDrag({
                mode: 'resize-sfx',
                id: s.id,
                cx: s.x,
                cy: s.y,
                origDist: Math.max(10, Math.hypot(x - s.x, y - s.y)),
                origFontSize: s.fontSize,
                origWarp: s.warp
                  ? {
                      tl: { ...s.warp.tl },
                      tr: { ...s.warp.tr },
                      br: { ...s.warp.br },
                      bl: { ...s.warp.bl },
                    }
                  : undefined,
              });
            } else {
              setDrag({
                mode: 'warp-sfx',
                id: s.id,
                corner,
                origQuad: {
                  tl: { ...quad.tl },
                  tr: { ...quad.tr },
                  br: { ...quad.br },
                  bl: { ...quad.bl },
                },
                rotation: s.rotation,
                cx: s.x,
                cy: s.y,
              });
            }
            return;
          }
        }
      }
    }

    // 2. Hit-test Lettering SFX (top layer, accounting for rotation & warp bounds)
    for (let i = page.letterings.length - 1; i >= 0; i--) {
      const s = page.letterings[i];
      const quad = getSfxQuad(s);
      const minX = Math.min(quad.tl.x, quad.tr.x, quad.br.x, quad.bl.x);
      const maxX = Math.max(quad.tl.x, quad.tr.x, quad.br.x, quad.bl.x);
      const minY = Math.min(quad.tl.y, quad.tr.y, quad.br.y, quad.bl.y);
      const maxY = Math.max(quad.tl.y, quad.tr.y, quad.br.y, quad.bl.y);
      const rad = (-s.rotation * Math.PI) / 180;
      const dx = x - s.x;
      const dy = y - s.y;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (lx >= minX && lx <= maxX && ly >= minY && ly <= maxY) {
        const wasAlreadySelected =
          selection?.type === 'lettering' && selection.id === s.id;
        onSelect({ type: 'lettering', id: s.id });
        setDrag({
          mode: 'move-sfx',
          id: s.id,
          startX: x,
          startY: y,
          origX: s.x,
          origY: s.y,
          wasAlreadySelected,
          moved: false,
        });
        return;
      }
    }

    // 3. Hit-test Balloons
    for (let i = page.balloons.length - 1; i >= 0; i--) {
      const b = page.balloons[i];
      if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
        onSelect({ type: 'balloon', id: b.id });
        setDrag({
          mode: 'move-balloon',
          id: b.id,
          startX: x,
          startY: y,
          origX: b.x,
          origY: b.y,
          origW: b.width,
          origH: b.height,
          origTailX: b.tailX,
          origTailY: b.tailY,
          origExtraTails: b.extraTails?.map((et) => ({ ...et })),
        });
        return;
      }
    }

    // 4. Hit-test Panels
    for (let i = page.panels.length - 1; i >= 0; i--) {
      const p = page.panels[i];
      if (x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height) {
        const wasAlreadySelected = selection?.type === 'panel' && selection.id === p.id;
        onSelect({ type: 'panel', id: p.id });
        if ((panImageMode || e.altKey) && p.image) {
          setDrag({
            mode: 'pan-image',
            id: p.id,
            startX: x,
            startY: y,
            origOffX: p.image.offsetX,
            origOffY: p.image.offsetY,
          });
        } else {
          setDrag({
            mode: 'move-panel',
            id: p.id,
            startX: x,
            startY: y,
            origX: p.x,
            origY: p.y,
            origW: p.width,
            origH: p.height,
            wasAlreadySelected,
            moved: false,
          });
        }
        return;
      }
    }

    onSelect(null);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!drag) return;
    const { x, y } = toPageCoords(e);

    if (drag.mode === 'resize-sfx') {
      const dist = Math.max(12, Math.hypot(x - drag.cx, y - drag.cy));
      const factor = Math.max(0.25, Math.min(4, dist / drag.origDist));
      const nextSize = Math.max(16, Math.min(220, Math.round(drag.origFontSize * factor)));
      onUpdatePage(
        (prev) => ({
          ...prev,
          letterings: prev.letterings.map((s) =>
            s.id === drag.id
              ? {
                  ...s,
                  fontSize: nextSize,
                  warp: drag.origWarp
                    ? {
                        tl: { x: Math.round(drag.origWarp.tl.x * factor), y: Math.round(drag.origWarp.tl.y * factor) },
                        tr: { x: Math.round(drag.origWarp.tr.x * factor), y: Math.round(drag.origWarp.tr.y * factor) },
                        br: { x: Math.round(drag.origWarp.br.x * factor), y: Math.round(drag.origWarp.br.y * factor) },
                        bl: { x: Math.round(drag.origWarp.bl.x * factor), y: Math.round(drag.origWarp.bl.y * factor) },
                      }
                    : undefined,
                }
              : s
          ),
        }),
        false
      );
      return;
    }

    if (drag.mode === 'warp-sfx') {
      const rad = (-drag.rotation * Math.PI) / 180;
      const rdx = x - drag.cx;
      const rdy = y - drag.cy;
      const lx = Math.round(rdx * Math.cos(rad) - rdy * Math.sin(rad));
      const ly = Math.round(rdx * Math.sin(rad) + rdy * Math.cos(rad));
      onUpdatePage(
        (prev) => ({
          ...prev,
          letterings: prev.letterings.map((s) =>
            s.id === drag.id
              ? {
                  ...s,
                  warp: {
                    ...drag.origQuad,
                    [drag.corner]: { x: lx, y: ly },
                  },
                }
              : s
          ),
        }),
        false
      );
      return;
    }

    if (drag.mode === 'rotate-sfx') {
      const angleDeg = Math.round((Math.atan2(y - drag.cy, x - drag.cx) * 180) / Math.PI + 90);
      onUpdatePage(
        (prev) => ({
          ...prev,
          letterings: prev.letterings.map((s) =>
            s.id === drag.id ? { ...s, rotation: angleDeg } : s
          ),
        }),
        false
      );
      return;
    }

    const dx = x - drag.startX;
    const dy = y - drag.startY;

    onUpdatePage((prev) => {
      if (drag.mode === 'move-panel') {
        if (!drag.moved && Math.hypot(dx, dy) > 3) {
          setDrag((d) => (d && d.mode === 'move-panel' ? { ...d, moved: true } : d));
        }
        return {
          ...prev,
          panels: prev.panels.map((p) =>
            p.id === drag.id
              ? { ...p, x: Math.round(drag.origX + dx), y: Math.round(drag.origY + dy) }
              : p
          ),
        };
      }
      if (drag.mode === 'resize-panel') {
        const a = drag.anchor ?? 'se';
        let nx = drag.origX;
        let ny = drag.origY;
        let nw = drag.origW;
        let nh = drag.origH;
        if (a.includes('e')) nw = Math.max(50, Math.round(drag.origW + dx));
        if (a.includes('s')) nh = Math.max(50, Math.round(drag.origH + dy));
        if (a.includes('w')) {
          const nextW = Math.max(50, Math.round(drag.origW - dx));
          nx = drag.origX + (drag.origW - nextW);
          nw = nextW;
        }
        if (a.includes('n')) {
          const nextH = Math.max(50, Math.round(drag.origH - dy));
          ny = drag.origY + (drag.origH - nextH);
          nh = nextH;
        }
        return {
          ...prev,
          panels: prev.panels.map((p) =>
            p.id === drag.id ? { ...p, x: nx, y: ny, width: nw, height: nh } : p
          ),
        };
      }
      if (drag.mode === 'rotate-panel') {
        const pcx = drag.origX + drag.origW / 2;
        const pcy = drag.origY + drag.origH / 2;
        const angleDeg = Math.round((Math.atan2(y - pcy, x - pcx) * 180) / Math.PI + 90);
        return {
          ...prev,
          panels: prev.panels.map((p) =>
            p.id === drag.id ? { ...p, rotation: angleDeg } : p
          ),
        };
      }
      if (drag.mode === 'reshape-panel' && drag.origPoints && drag.vertexIdx !== undefined) {
        const relX = Math.max(-0.5, Math.min(1.5, +((x - drag.origX) / Math.max(1, drag.origW)).toFixed(3)));
        const relY = Math.max(-0.5, Math.min(1.5, +((y - drag.origY) / Math.max(1, drag.origH)).toFixed(3)));
        const nextPts = drag.origPoints.map((pt, i) =>
          i === drag.vertexIdx ? { x: relX, y: relY } : pt
        );
        return {
          ...prev,
          panels: prev.panels.map((p) =>
            p.id === drag.id ? { ...p, shape: 'polygon', points: nextPts } : p
          ),
        };
      }
      if (drag.mode === 'pan-image') {
        return {
          ...prev,
          panels: prev.panels.map((p) =>
            p.id === drag.id && p.image
              ? {
                  ...p,
                  image: {
                    ...p.image,
                    offsetX: Math.round(drag.origOffX + dx),
                    offsetY: Math.round(drag.origOffY + dy),
                  },
                }
              : p
          ),
        };
      }
      if (drag.mode === 'move-balloon') {
        return {
          ...prev,
          balloons: prev.balloons.map((b) =>
            b.id === drag.id
              ? {
                  ...b,
                  x: Math.round(drag.origX + dx),
                  y: Math.round(drag.origY + dy),
                  tailX: Math.round(drag.origTailX + dx),
                  tailY: Math.round(drag.origTailY + dy),
                  extraTails: drag.origExtraTails?.map((et) => ({
                    ...et,
                    x: Math.round(et.x + dx),
                    y: Math.round(et.y + dy),
                  })),
                }
              : b
          ),
        };
      }
      if (drag.mode === 'resize-balloon') {
        const a = drag.anchor ?? 'se';
        let nx = drag.origX;
        let ny = drag.origY;
        let nw = drag.origW;
        let nh = drag.origH;
        if (a.includes('e')) nw = Math.max(60, Math.round(drag.origW + dx));
        if (a.includes('s')) nh = Math.max(40, Math.round(drag.origH + dy));
        if (a.includes('w')) {
          const nextW = Math.max(60, Math.round(drag.origW - dx));
          nx = drag.origX + (drag.origW - nextW);
          nw = nextW;
        }
        if (a.includes('n')) {
          const nextH = Math.max(40, Math.round(drag.origH - dy));
          ny = drag.origY + (drag.origH - nextH);
          nh = nextH;
        }
        return {
          ...prev,
          balloons: prev.balloons.map((b) =>
            b.id === drag.id ? { ...b, x: nx, y: ny, width: nw, height: nh } : b
          ),
        };
      }
      if (drag.mode === 'move-tail-curve') {
        const bcx = drag.origX + drag.origW / 2;
        const bcy = drag.origY + drag.origH / 2;
        const midX = (bcx + drag.origTailX) / 2;
        const midY = (bcy + drag.origTailY) / 2;
        const tAngle = Math.atan2(drag.origTailY - bcy, drag.origTailX - bcx);
        const perp = tAngle + Math.PI / 2;
        const proj = (x - midX) * Math.cos(perp) + (y - midY) * Math.sin(perp);
        const nextCurve = Math.max(-120, Math.min(120, Math.round(proj / 0.55)));
        return {
          ...prev,
          balloons: prev.balloons.map((b) =>
            b.id === drag.id ? { ...b, tailCurve: nextCurve } : b
          ),
        };
      }
      if (drag.mode === 'move-extra-tail' && drag.extraTailId) {
        return {
          ...prev,
          balloons: prev.balloons.map((b) =>
            b.id === drag.id
              ? {
                  ...b,
                  extraTails: (b.extraTails ?? []).map((et) =>
                    et.id === drag.extraTailId
                      ? {
                          ...et,
                          x: Math.round(drag.origTailX + dx),
                          y: Math.round(drag.origTailY + dy),
                        }
                      : et
                  ),
                }
              : b
          ),
        };
      }
      if (drag.mode === 'rotate-balloon') {
        const bcx = drag.origX + drag.origW / 2;
        const bcy = drag.origY + drag.origH / 2;
        const angleDeg = Math.round((Math.atan2(y - bcy, x - bcx) * 180) / Math.PI + 90);
        return {
          ...prev,
          balloons: prev.balloons.map((b) =>
            b.id === drag.id ? { ...b, rotation: angleDeg } : b
          ),
        };
      }
      if (drag.mode === 'move-tail') {
        return {
          ...prev,
          balloons: prev.balloons.map((b) =>
            b.id === drag.id
              ? { ...b, tailX: Math.round(drag.origTailX + dx), tailY: Math.round(drag.origTailY + dy) }
              : b
          ),
        };
      }
      if (drag.mode === 'move-sfx') {
        if (!drag.moved && Math.hypot(dx, dy) > 3) {
          setDrag((d) => (d && d.mode === 'move-sfx' ? { ...d, moved: true } : d));
        }
        return {
          ...prev,
          letterings: prev.letterings.map((s) =>
            s.id === drag.id
              ? { ...s, x: Math.round(drag.origX + dx), y: Math.round(drag.origY + dy) }
              : s
          ),
        };
      }
      return prev;
    }, false);
  };

  const handleMouseUp = () => {
    if (drag) {
      if (drag.mode === 'move-sfx' && drag.wasAlreadySelected && !drag.moved) {
        onToggleSfxEditMode();
      } else if (drag.mode === 'move-panel' && drag.wasAlreadySelected && !drag.moved) {
        onTogglePanelEditMode();
      }
      setDrag(null);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const { x, y } = toPageCoords(e);
    const hit = [...page.panels]
      .reverse()
      .find((p) => x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height);
    if (!hit || !hit.image) return;

    // Zoom image inside panel when in Pan/Crop Image mode or holding Alt
    if (panImageMode || e.altKey) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1.1 : 0.9;
      onUpdatePage(
        (prev) => ({
          ...prev,
          panels: prev.panels.map((p) =>
            p.id === hit.id && p.image
              ? {
                  ...p,
                  image: {
                    ...p.image,
                    scale: Math.max(0.2, Math.min(6, +(p.image.scale * delta).toFixed(3))),
                  },
                }
              : p
          ),
        }),
        false
      );
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    const { x, y } = toPageCoords(e);
    const hit = [...page.panels]
      .reverse()
      .find((p) => x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height);
    setHoverPanelId(hit ? hit.id : null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const { x, y } = toPageCoords(e);
    setHoverPanelId(null);
    const hit = [...page.panels]
      .reverse()
      .find((p) => x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height);
    if (!hit) return;

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onDropImageOnPanel(hit.id, reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (playTimeSec !== null) return;
    const { x, y } = toPageCoords(e);

    // Check SFX first
    for (let i = page.letterings.length - 1; i >= 0; i--) {
      const s = page.letterings[i];
      const quad = getSfxQuad(s);
      const minX = Math.min(quad.tl.x, quad.tr.x, quad.br.x, quad.bl.x);
      const maxX = Math.max(quad.tl.x, quad.tr.x, quad.br.x, quad.bl.x);
      const minY = Math.min(quad.tl.y, quad.tr.y, quad.br.y, quad.bl.y);
      const maxY = Math.max(quad.tl.y, quad.tr.y, quad.br.y, quad.bl.y);
      const rad = (-s.rotation * Math.PI) / 180;
      const dx = x - s.x;
      const dy = y - s.y;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (lx >= minX && lx <= maxX && ly >= minY && ly <= maxY) {
        onSelect({ type: 'lettering', id: s.id });
        setInlineEdit({
          type: 'lettering',
          id: s.id,
          value: String(s.text ?? ''),
          left: (s.x - 110) * zoom,
          top: (s.y - 24) * zoom,
          width: Math.max(160, 220 * zoom),
          height: 44,
        });
        return;
      }
    }

    // Check Balloons
    for (let i = page.balloons.length - 1; i >= 0; i--) {
      const b = page.balloons[i];
      if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
        onSelect({ type: 'balloon', id: b.id });
        setInlineEdit({
          type: 'balloon',
          id: b.id,
          value: b.text,
          left: b.x * zoom,
          top: b.y * zoom,
          width: Math.max(150, b.width * zoom),
          height: Math.max(64, b.height * zoom),
        });
        return;
      }
    }
  };

  const commitInlineEdit = () => {
    if (!inlineEdit) return;
    const { type, id, value } = inlineEdit;
    onUpdatePage((prev) => {
      if (type === 'balloon') {
        return {
          ...prev,
          balloons: prev.balloons.map((b) => (b.id === id ? { ...b, text: value } : b)),
        };
      }
      return {
        ...prev,
        letterings: prev.letterings.map((s) =>
          s.id === id ? { ...s, text: value || 'SFX!' } : s
        ),
      };
    });
    setInlineEdit(null);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: page.width * zoom,
        height: page.height * zoom,
        boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        borderRadius: 4,
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        onWheel={handleWheel}
        onDragOver={handleDragOver}
        onDragLeave={() => setHoverPanelId(null)}
        onDrop={handleDrop}
        style={{
          width: page.width * zoom,
          height: page.height * zoom,
          display: 'block',
          cursor: panImageMode ? 'grab' : drag ? 'grabbing' : 'default',
        }}
      />

      {inlineEdit && (
        <textarea
          autoFocus
          value={inlineEdit.value}
          onChange={(e) =>
            setInlineEdit((prev) => (prev ? { ...prev, value: e.target.value } : null))
          }
          onBlur={commitInlineEdit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setInlineEdit(null);
            } else if (
              (e.key === 'Enter' && inlineEdit.type === 'lettering') ||
              (e.key === 'Enter' && (e.ctrlKey || e.metaKey))
            ) {
              e.preventDefault();
              commitInlineEdit();
            }
          }}
          style={{
            position: 'absolute',
            left: Math.max(4, Math.min(page.width * zoom - inlineEdit.width - 4, inlineEdit.left)),
            top: Math.max(4, Math.min(page.height * zoom - inlineEdit.height - 4, inlineEdit.top)),
            width: inlineEdit.width,
            height: inlineEdit.height,
            zIndex: 30,
            padding: 8,
            borderRadius: 8,
            border: '2px solid var(--accent)',
            background: 'rgba(15, 18, 25, 0.94)',
            color: '#ffffff',
            fontSize: 13,
            fontWeight: 600,
            textAlign: 'center',
            resize: 'none',
            boxShadow: '0 10px 30px rgba(0,0,0,0.65)',
          }}
        />
      )}
    </div>
  );
};
