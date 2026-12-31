import { ComicPage, SelectionTarget } from '../types/comic';
import { getDefaultPanelPoints, getSfxQuad } from './renderPage';

function drawRotationLollipop(ctx: CanvasRenderingContext2D, x: number, y: number, stemLen = 24) {
  ctx.setLineDash([]);
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - stemLen);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y - stemLen - 2, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function draw8ResizeHandles(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const handles = [
    { x, y },
    { x: x + w / 2, y },
    { x: x + w, y },
    { x: x + w, y: y + h / 2 },
    { x: x + w, y: y + h },
    { x: x + w / 2, y: y + h },
    { x, y: y + h },
    { x, y: y + h / 2 },
  ];
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1.8;
  for (const pt of handles) {
    ctx.fillRect(pt.x - 4.5, pt.y - 4.5, 9, 9);
    ctx.strokeRect(pt.x - 4.5, pt.y - 4.5, 9, 9);
  }
}

function drawCircleHandle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string,
  stroke = '#ffffff'
) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawSelectionOverlay(
  ctx: CanvasRenderingContext2D,
  page: ComicPage,
  selection: SelectionTarget,
  panelEditMode: 'resize' | 'reshape',
  sfxEditMode: 'resize' | 'warp'
) {
  if (!selection) return;
  ctx.save();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);

  if (selection.type === 'panel') {
    const p = page.panels.find((item) => item.id === selection.id);
    if (p) {
      ctx.strokeRect(p.x - 3, p.y - 3, p.width + 6, p.height + 6);
      drawRotationLollipop(ctx, p.x + p.width / 2, p.y - 3, 24);

      if (panelEditMode === 'reshape') {
        const pts = getDefaultPanelPoints(p);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          const vx = p.x + pt.x * p.width;
          const vy = p.y + pt.y * p.height;
          if (idx === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
        for (const pt of pts) {
          drawCircleHandle(ctx, p.x + pt.x * p.width, p.y + pt.y * p.height, 7, '#ef4444');
        }
      } else {
        draw8ResizeHandles(ctx, p.x, p.y, p.width, p.height);
      }
    }
  } else if (selection.type === 'balloon') {
    const b = page.balloons.find((item) => item.id === selection.id);
    if (b) {
      ctx.strokeRect(b.x - 3, b.y - 3, b.width + 6, b.height + 6);
      drawRotationLollipop(ctx, b.x + b.width / 2, b.y - 3, 24);
      draw8ResizeHandles(ctx, b.x, b.y, b.width, b.height);

      if (b.showTail && b.kind !== 'caption') {
        const bcx = b.x + b.width / 2;
        const bcy = b.y + b.height / 2;
        const tAngle = Math.atan2(b.tailY - bcy, b.tailX - bcx);
        const perp = tAngle + Math.PI / 2;
        const curveVal = b.tailCurve ?? 18;
        const chx = (bcx + b.tailX) / 2 + Math.cos(perp) * (curveVal * 0.55);
        const chy = (bcy + b.tailY) / 2 + Math.sin(perp) * (curveVal * 0.55);

        if ((b.tailType ?? (b.kind === 'thought' ? 'bubble' : 'curved')) === 'curved') {
          ctx.save();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(bcx, bcy);
          ctx.lineTo(chx, chy);
          ctx.lineTo(b.tailX, b.tailY);
          ctx.stroke();
          ctx.restore();
          drawCircleHandle(ctx, chx, chy, 6, '#ef4444');
        }

        drawCircleHandle(ctx, b.tailX, b.tailY, 7, '#3b82f6');
        for (const et of b.extraTails ?? []) {
          drawCircleHandle(ctx, et.x, et.y, 6.5, '#3b82f6');
        }
      }
    }
  } else if (selection.type === 'lettering') {
    const s = page.letterings.find((item) => item.id === selection.id);
    if (s) {
      const quad = getSfxQuad(s);
      ctx.translate(s.x, s.y);
      ctx.rotate((s.rotation * Math.PI) / 180);

      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(quad.tl.x, quad.tl.y);
      ctx.lineTo(quad.tr.x, quad.tr.y);
      ctx.lineTo(quad.br.x, quad.br.y);
      ctx.lineTo(quad.bl.x, quad.bl.y);
      ctx.closePath();
      ctx.stroke();

      drawRotationLollipop(ctx, (quad.tl.x + quad.tr.x) / 2, Math.min(quad.tl.y, quad.tr.y), 26);

      for (const pt of [quad.tl, quad.tr, quad.br, quad.bl]) {
        if (sfxEditMode === 'warp') {
          drawCircleHandle(ctx, pt.x, pt.y, 6.5, '#ef4444');
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 2;
          ctx.fillRect(pt.x - 5.5, pt.y - 5.5, 11, 11);
          ctx.strokeRect(pt.x - 5.5, pt.y - 5.5, 11, 11);
        }
      }
    }
  }

  ctx.restore();
}
