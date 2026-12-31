import { ComicPage, ComicPanel, LetteringSFX, Point2D, WarpQuad } from '../types/comic';
import {
  createAngleGradient,
  drawBalloonOnContext,
  hexToRgba,
} from './balloonGeometry';
import { getFilteredCanvas, loadImage } from './imageFilters';

export async function preloadPageImages(page: ComicPage): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  const jobs = page.panels
    .filter((p) => p.image?.src)
    .map(async (p) => {
      try {
        const img = await loadImage(p.image!.src);
        map.set(p.id, img);
      } catch {
        // Ignore broken image URLs gracefully
      }
    });
  await Promise.all(jobs);
  return map;
}

export function drawPageBackground(ctx: CanvasRenderingContext2D, page: ComicPage) {
  ctx.save();
  if (page.backgroundType === 'gradient' && page.backgroundGradientEnd) {
    const grad = ctx.createLinearGradient(0, 0, 0, page.height);
    grad.addColorStop(0, page.backgroundColor);
    grad.addColorStop(1, page.backgroundGradientEnd);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = page.backgroundColor;
  }
  ctx.fillRect(0, 0, page.width, page.height);

  if (page.texture === 'halftone') {
    ctx.fillStyle = 'rgba(100, 116, 139, 0.14)';
    const step = 18;
    for (let y = 9; y < page.height; y += step) {
      for (let x = 9; x < page.width; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (page.texture === 'paper') {
    ctx.fillStyle = 'rgba(120, 113, 108, 0.06)';
    for (let i = 0; i < 1600; i++) {
      const px = (i * 197) % page.width;
      const py = (i * 353) % page.height;
      ctx.fillRect(px, py, 2, 2);
    }
  } else if (page.texture === 'speedlines') {
    const cx = page.width / 2;
    const cy = page.height / 2;
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 180, cy + Math.sin(a) * 180);
      ctx.lineTo(cx + Math.cos(a) * 900, cy + Math.sin(a) * 900);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function getDefaultPanelPoints(panel: ComicPanel): Point2D[] {
  if (panel.points && panel.points.length >= 3) return panel.points;
  const s = panel.shape ?? 'rect';
  if (s === 'trapezoid') {
    return [
      { x: 0.12, y: 0 },
      { x: 0.88, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ];
  }
  if (s === 'parallelogram') {
    return [
      { x: 0.16, y: 0 },
      { x: 1, y: 0 },
      { x: 0.84, y: 1 },
      { x: 0, y: 1 },
    ];
  }
  if (s === 'hexagon') {
    return [
      { x: 0.25, y: 0 },
      { x: 0.75, y: 0 },
      { x: 1, y: 0.5 },
      { x: 0.75, y: 1 },
      { x: 0.25, y: 1 },
      { x: 0, y: 0.5 },
    ];
  }
  if (s === 'diamond') {
    return [
      { x: 0.5, y: 0 },
      { x: 1, y: 0.5 },
      { x: 0.5, y: 1 },
      { x: 0, y: 0.5 },
    ];
  }
  return [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];
}

export function tracePanelShapePath(ctx: CanvasRenderingContext2D, panel: ComicPanel) {
  const { x, y, width: w, height: h, cornerRadius: r } = panel;
  const shape = panel.shape ?? 'rect';

  if (panel.points && panel.points.length >= 3) {
    ctx.beginPath();
    panel.points.forEach((pt, idx) => {
      const px = x + pt.x * w;
      const py = y + pt.y * h;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    return;
  }

  if (shape === 'circle') {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (shape === 'star') {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const spikes = 10;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const mult = i % 2 === 0 ? 0.5 : 0.28;
      const px = cx + Math.cos(a) * w * mult;
      const py = cy + Math.sin(a) * h * mult;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }

  if (shape === 'heart') {
    const cx = x + w / 2;
    const topY = y + h * 0.28;
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.96);
    ctx.bezierCurveTo(x - w * 0.05, y + h * 0.62, x + w * 0.02, y + h * 0.02, cx, topY);
    ctx.bezierCurveTo(x + w * 0.98, y + h * 0.02, x + w * 1.05, y + h * 0.62, cx, y + h * 0.96);
    ctx.closePath();
    return;
  }

  if (shape === 'trapezoid' || shape === 'parallelogram' || shape === 'hexagon' || shape === 'diamond') {
    const pts = getDefaultPanelPoints(panel);
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const px = x + pt.x * w;
      const py = y + pt.y * h;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    return;
  }

  drawRoundedRectPath(ctx, x, y, w, h, r);
}

export function drawPanelOnContext(
  ctx: CanvasRenderingContext2D,
  panel: ComicPanel,
  loadedImg?: HTMLImageElement
) {
  ctx.save();
  ctx.globalAlpha = (panel.opacity ?? 100) / 100;

  const cx = panel.x + panel.width / 2;
  const cy = panel.y + panel.height / 2;

  if (panel.rotation || panel.skewX) {
    ctx.translate(cx, cy);
    if (panel.rotation) ctx.rotate((panel.rotation * Math.PI) / 180);
    if (panel.skewX) {
      ctx.transform(1, 0, Math.tan((panel.skewX * Math.PI) / 180), 1, 0, 0);
    }
    ctx.translate(-cx, -cy);
  }

  const shadow = panel.shadow ?? {
    enabled: true,
    color: '#0f172a',
    offsetX: 5,
    offsetY: 5,
    blur: 0,
    opacity: 16,
  };

  const fillType = panel.fillType ?? 'color';
  const fillAlpha = fillType === 'none' ? 0 : (panel.fillOpacity ?? 100) / 100;

  // Panel shadow + fill
  if (fillAlpha > 0) {
    ctx.save();
    if (shadow.enabled) {
      ctx.shadowColor = hexToRgba(shadow.color, shadow.opacity / 100);
      ctx.shadowBlur = shadow.blur;
      ctx.shadowOffsetX = shadow.offsetX;
      ctx.shadowOffsetY = shadow.offsetY;
    }
    tracePanelShapePath(ctx, panel);
    if (fillType === 'gradient' && panel.fillGradientEnd) {
      ctx.fillStyle = createAngleGradient(
        ctx,
        panel.x,
        panel.y,
        panel.width,
        panel.height,
        panel.fillGradientAngle ?? 180,
        hexToRgba(panel.backgroundColor, fillAlpha),
        hexToRgba(panel.fillGradientEnd, fillAlpha)
      );
    } else {
      ctx.fillStyle = hexToRgba(panel.backgroundColor, fillAlpha);
    }
    ctx.fill();
    ctx.restore();
  }

  tracePanelShapePath(ctx, panel);

  if (panel.image && loadedImg) {
    ctx.save();
    ctx.clip();

    const filtered = getFilteredCanvas(loadedImg, panel.filter);
    const iw =
      filtered instanceof HTMLImageElement ? filtered.naturalWidth || 1 : filtered.width || 1;
    const ih =
      filtered instanceof HTMLImageElement ? filtered.naturalHeight || 1 : filtered.height || 1;
    const coverScale = Math.max(panel.width / iw, panel.height / ih);
    const finalScale = coverScale * panel.image.scale;

    const icx = panel.x + panel.width / 2 + panel.image.offsetX;
    const icy = panel.y + panel.height / 2 + panel.image.offsetY;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(icx, icy);
    ctx.rotate((panel.image.rotation * Math.PI) / 180);
    ctx.scale(finalScale, finalScale);
    ctx.drawImage(filtered, -iw / 2, -ih / 2);
    ctx.restore();
  } else if (fillAlpha > 0.1) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(100, 116, 139, 0.25)';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Drop foto di sini', panel.x + panel.width / 2, panel.y + panel.height / 2);
    ctx.restore();
  }

  // Optional outer stroke
  if ((panel.outerStrokeWidth ?? 0) > 0) {
    tracePanelShapePath(ctx, panel);
    ctx.strokeStyle = panel.outerStrokeColor || '#ffffff';
    ctx.lineWidth = panel.borderWidth + panel.outerStrokeWidth! * 2;
    ctx.stroke();
  }

  if (panel.borderWidth > 0) {
    const st = panel.borderStyle ?? 'solid';
    ctx.strokeStyle = panel.borderColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    tracePanelShapePath(ctx, panel);
    if (st === 'dashed') {
      ctx.setLineDash([10, 6]);
      ctx.lineWidth = panel.borderWidth;
      ctx.stroke();
    } else if (st === 'dotted') {
      ctx.setLineDash([3, 6]);
      ctx.lineWidth = panel.borderWidth;
      ctx.stroke();
    } else if (st === 'chalk' || st === 'charcoal' || st === 'dry-brush') {
      ctx.setLineDash(st === 'dry-brush' ? [22, 3, 12, 3] : [8, 2, 4, 1.5]);
      ctx.lineWidth = panel.borderWidth;
      ctx.stroke();
      ctx.save();
      ctx.translate(1.2, -1.2);
      ctx.globalAlpha *= 0.65;
      ctx.lineWidth = Math.max(1, panel.borderWidth * 0.55);
      ctx.stroke();
      ctx.restore();
    } else if (st === 'sketch' || st === 'brush-heavy') {
      ctx.lineWidth = st === 'brush-heavy' ? panel.borderWidth * 1.2 : panel.borderWidth * 0.7;
      ctx.stroke();
      ctx.save();
      ctx.translate(1.5, 1.5);
      ctx.lineWidth = Math.max(1, panel.borderWidth * 0.55);
      ctx.stroke();
      ctx.restore();
    } else if (st === 'broken-ink' || st === 'splatter') {
      ctx.setLineDash([4, 5, 10, 6, 2, 4]);
      ctx.lineWidth = panel.borderWidth * 0.9;
      ctx.stroke();
    } else {
      ctx.lineWidth = panel.borderWidth;
      ctx.stroke();
    }
  }
  ctx.restore();
}

let measureCtx: CanvasRenderingContext2D | null = null;
function getMeasureCtx(): CanvasRenderingContext2D | null {
  if (!measureCtx && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    measureCtx = c.getContext('2d');
  }
  return measureCtx;
}

export function getSfxBaseBox(sfx: LetteringSFX): { w: number; h: number } {
  const textStr = String(sfx.text ?? '') || ' ';
  const strokePad = sfx.strokeWidth * (sfx.outlines === 2 ? 1.8 : 1.1) + 8;
  const ctx = getMeasureCtx();
  if (ctx) {
    const italic = sfx.fontItalic ? 'italic ' : '';
    ctx.font = `${italic}900 ${sfx.fontSize}px "${sfx.fontFamily}", Impact, sans-serif`;
    if ('letterSpacing' in ctx && typeof sfx.letterSpacing === 'number') {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${sfx.letterSpacing}px`;
    }
    const m = ctx.measureText(textStr);
    const ascent = m.actualBoundingBoxAscent || sfx.fontSize * 0.72;
    const descent = m.actualBoundingBoxDescent || sfx.fontSize * 0.16;
    const rawH = ascent + descent;
    const skewExtra = Math.abs(Math.tan((sfx.skewX * Math.PI) / 180)) * rawH * 0.75;
    const rawW = m.width + skewExtra;
    return {
      w: Math.max(36, Math.ceil(rawW + strokePad)),
      h: Math.max(28, Math.ceil(rawH + strokePad)),
    };
  }
  const w = Math.max(48, textStr.length * sfx.fontSize * 0.44 + strokePad);
  const h = Math.max(32, sfx.fontSize * 0.95 + strokePad);
  return { w, h };
}

export function getSfxQuad(sfx: LetteringSFX): WarpQuad {
  if (sfx.warp) return sfx.warp;
  const { w, h } = getSfxBaseBox(sfx);
  return {
    tl: { x: -w / 2, y: -h / 2 },
    tr: { x: w / 2, y: -h / 2 },
    br: { x: w / 2, y: h / 2 },
    bl: { x: -w / 2, y: h / 2 },
  };
}

function bilerp(quad: WarpQuad, u: number, v: number): Point2D {
  const topX = quad.tl.x + (quad.tr.x - quad.tl.x) * u;
  const topY = quad.tl.y + (quad.tr.y - quad.tl.y) * u;
  const botX = quad.bl.x + (quad.br.x - quad.bl.x) * u;
  const botY = quad.bl.y + (quad.br.y - quad.bl.y) * u;
  return {
    x: topX + (botX - topX) * v,
    y: topY + (botY - topY) * v,
  };
}

function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: HTMLCanvasElement,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  dx0: number,
  dy0: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number
) {
  const denom = sx0 * (sy1 - sy2) - sy0 * (sx1 - sx2) + (sx1 * sy2 - sx2 * sy1);
  if (Math.abs(denom) < 1e-4) return;

  const a = (dx0 * (sy1 - sy2) - sy0 * (dx1 - dx2) + (dx1 * sy2 - dx2 * sy1)) / denom;
  const b = (dy0 * (sy1 - sy2) - sy0 * (dy1 - dy2) + (dy1 * sy2 - dy2 * sy1)) / denom;
  const c = (sx0 * (dx1 - dx2) - dx0 * (sx1 - sx2) + (sx1 * dx2 - sx2 * dx1)) / denom;
  const d = (sx0 * (dy1 - dy2) - dy0 * (sx1 - sx2) + (sx1 * dy2 - sx2 * dy1)) / denom;
  const e =
    (sx0 * (sy1 * dx2 - sy2 * dx1) -
      sy0 * (sx1 * dx2 - sx2 * dx1) +
      dx0 * (sx1 * sy2 - sx2 * sy1)) /
    denom;
  const f =
    (sx0 * (sy1 * dy2 - sy2 * dy1) -
      sy0 * (sx1 * dy2 - sx2 * dy1) +
      dy0 * (sx1 * sy2 - sx2 * sy1)) /
    denom;

  // Slightly expand clip triangle outward by 0.6px from centroid to avoid hairline seams
  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const exp = (px: number, py: number) => {
    const vx = px - cx;
    const vy = py - cy;
    const len = Math.hypot(vx, vy) || 1;
    return [px + (vx / len) * 0.6, py + (vy / len) * 0.6] as const;
  };
  const [ex0, ey0] = exp(dx0, dy0);
  const [ex1, ey1] = exp(dx1, dy1);
  const [ex2, ey2] = exp(dx2, dy2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ex0, ey0);
  ctx.lineTo(ex1, ey1);
  ctx.lineTo(ex2, ey2);
  ctx.closePath();
  ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

function renderSfxTextToContext(ctx: CanvasRenderingContext2D, sfx: LetteringSFX, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);
  if (sfx.skewX !== 0) {
    ctx.transform(1, 0, Math.tan((sfx.skewX * Math.PI) / 180), 1, 0, 0);
  }

  const italic = sfx.fontItalic ? 'italic ' : '';
  ctx.font = `${italic}900 ${sfx.fontSize}px "${sfx.fontFamily}", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if ('letterSpacing' in ctx && typeof sfx.letterSpacing === 'number') {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${sfx.letterSpacing}px`;
  }

  const textStr = String(sfx.text ?? '');
  const shadow = sfx.shadow ?? {
    enabled: true,
    color: sfx.shadowColor || '#000000',
    offsetX: 5,
    offsetY: 6,
    blur: 0,
    opacity: 100,
  };

  if (shadow.enabled) {
    ctx.save();
    ctx.fillStyle = hexToRgba(shadow.color, shadow.opacity / 100);
    if (shadow.blur > 0) {
      ctx.shadowColor = hexToRgba(shadow.color, shadow.opacity / 100);
      ctx.shadowBlur = shadow.blur;
    }
    ctx.fillText(textStr, shadow.offsetX, shadow.offsetY);
    ctx.restore();
  }

  if (sfx.outlines === 2 && sfx.strokeWidth > 0) {
    ctx.strokeStyle = sfx.outerStrokeColor || '#ffffff';
    ctx.lineWidth = sfx.strokeWidth * 1.9;
    ctx.strokeText(textStr, 0, 0);
  }

  if (sfx.strokeWidth > 0) {
    ctx.strokeStyle = sfx.strokeColor;
    ctx.lineWidth = sfx.strokeWidth;
    ctx.strokeText(textStr, 0, 0);
  }

  if (sfx.fillType === 'color') {
    ctx.fillStyle = sfx.fillColor;
  } else {
    const estW = Math.max(80, textStr.length * sfx.fontSize * 0.56);
    ctx.fillStyle = createAngleGradient(
      ctx,
      -estW / 2,
      -sfx.fontSize / 2,
      estW,
      sfx.fontSize,
      sfx.fillGradientAngle ?? 180,
      sfx.fillColor,
      sfx.gradientEnd
    );
  }
  ctx.fillText(textStr, 0, 0);
  ctx.restore();
}

export function drawLetteringOnContext(ctx: CanvasRenderingContext2D, sfx: LetteringSFX) {
  ctx.save();
  ctx.globalAlpha = (sfx.opacity ?? 100) / 100;
  ctx.translate(sfx.x, sfx.y);
  ctx.rotate((sfx.rotation * Math.PI) / 180);

  if (!sfx.warp) {
    renderSfxTextToContext(ctx, sfx, 0, 0);
    ctx.restore();
    return;
  }

  // Render onto a generous 2x offscreen canvas so NO ascender, skew, outline, or shadow can clip,
  // then auto-detect the exact non-transparent pixel bounds and map them cleanly 0..1 onto the quad!
  const { w, h } = getSfxBaseBox(sfx);
  const marginX = Math.ceil(sfx.fontSize * 1.2 + sfx.strokeWidth * 3 + 32);
  const marginY = Math.ceil(sfx.fontSize * 0.9 + sfx.strokeWidth * 3 + 32);
  const offW = w + marginX * 2;
  const offH = h + marginY * 2;

  const scale = 2;
  const off = document.createElement('canvas');
  off.width = Math.ceil(offW * scale);
  off.height = Math.ceil(offH * scale);
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (octx) {
    octx.scale(scale, scale);
    renderSfxTextToContext(octx, sfx, offW / 2, offH / 2);

    // Find exact tight non-transparent pixel bounds on the offscreen bitmap
    const imgData = octx.getImageData(0, 0, off.width, off.height).data;
    let minX = off.width;
    let minY = off.height;
    let maxX = 0;
    let maxY = 0;
    // Stride by 2px for ultra-fast scan (<0.2ms), then pad by 3px
    for (let py = 0; py < off.height; py += 2) {
      const rowOff = py * off.width * 4;
      for (let px = 0; px < off.width; px += 2) {
        if (imgData[rowOff + px * 4 + 3] > 8) {
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }
    }

    if (maxX <= minX || maxY <= minY) {
      minX = 0;
      minY = 0;
      maxX = off.width;
      maxY = off.height;
    } else {
      minX = Math.max(0, minX - 4);
      minY = Math.max(0, minY - 4);
      maxX = Math.min(off.width, maxX + 4);
      maxY = Math.min(off.height, maxY + 4);
    }

    const srcW = Math.max(1, maxX - minX);
    const srcH = Math.max(1, maxY - minY);
    const cols = 14;
    const rows = 8;
    const quad = sfx.warp;

    for (let r = 0; r < rows; r++) {
      const v0 = r / rows;
      const v1 = (r + 1) / rows;
      for (let c = 0; c < cols; c++) {
        const u0 = c / cols;
        const u1 = (c + 1) / cols;

        const sx0 = minX + u0 * srcW;
        const sy0 = minY + v0 * srcH;
        const sx1 = minX + u1 * srcW;
        const sy1 = minY + v0 * srcH;
        const sx2 = minX + u1 * srcW;
        const sy2 = minY + v1 * srcH;
        const sx3 = minX + u0 * srcW;
        const sy3 = minY + v1 * srcH;

        const p0 = bilerp(quad, u0, v0);
        const p1 = bilerp(quad, u1, v0);
        const p2 = bilerp(quad, u1, v1);
        const p3 = bilerp(quad, u0, v1);

        drawTexturedTriangle(ctx, off, sx0, sy0, sx1, sy1, sx2, sy2, p0.x, p0.y, p1.x, p1.y, p2.x, p2.y);
        drawTexturedTriangle(ctx, off, sx0, sy0, sx2, sy2, sx3, sy3, p0.x, p0.y, p2.x, p2.y, p3.x, p3.y);
      }
    }
  }

  ctx.restore();
}

export async function renderPageToCanvas(
  canvas: HTMLCanvasElement,
  page: ComicPage,
  pixelRatio = 1
) {
  canvas.width = page.width * pixelRatio;
  canvas.height = page.height * pixelRatio;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const images = await preloadPageImages(page);

  ctx.save();
  ctx.scale(pixelRatio, pixelRatio);
  drawPageBackground(ctx, page);

  for (const panel of page.panels) {
    drawPanelOnContext(ctx, panel, images.get(panel.id));
  }
  for (const balloon of page.balloons) {
    drawBalloonOnContext(ctx, balloon);
  }
  for (const sfx of page.letterings) {
    drawLetteringOnContext(ctx, sfx);
  }
  ctx.restore();
}
