import { SpeechBalloon } from '../types/comic';

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = num >> 16;
  const g = (num >> 8) & 0x00ff;
  const b = num & 0x0000ff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function createAngleGradient(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  angleDeg: number,
  c1: string,
  c2: string
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.hypot(w, h) / 2;
  const grad = ctx.createLinearGradient(
    cx - Math.cos(rad) * r,
    cy - Math.sin(rad) * r,
    cx + Math.cos(rad) * r,
    cy + Math.sin(rad) * r
  );
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  return grad;
}

export function drawBalloonOnContext(
  ctx: CanvasRenderingContext2D,
  b: SpeechBalloon
) {
  ctx.save();
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const rx = b.width / 2;
  const ry = b.height / 2;

  // Overall element opacity
  ctx.globalAlpha = (b.opacity ?? 100) / 100;

  // Element rotation around center
  if (b.rotation) {
    ctx.translate(cx, cy);
    ctx.rotate((b.rotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }

  const fillType = b.fillType ?? 'color';
  const fillOpacity = fillType === 'none' ? 0 : (b.fillOpacity ?? 100) / 100;
  const strokeEnabled = b.strokeEnabled ?? b.strokeWidth > 0;
  const strokeStyle = b.strokeStyle ?? (b.kind === 'whisper' ? 'dashed' : 'solid');
  const lineJoin = b.lineJoin ?? 'round';

  const shadow = b.shadow ?? {
    enabled: b.shadowEnabled ?? true,
    color: '#0f172a',
    offsetX: 3,
    offsetY: 5,
    blur: 4,
    opacity: 28,
  };

  ctx.strokeStyle = b.strokeColor;
  ctx.lineWidth = b.strokeWidth;
  ctx.lineJoin = lineJoin;
  ctx.lineCap = 'round';

  if (shadow.enabled && fillOpacity > 0.02) {
    ctx.shadowColor = hexToRgba(shadow.color, shadow.opacity / 100);
    ctx.shadowBlur = shadow.blur;
    ctx.shadowOffsetX = shadow.offsetX;
    ctx.shadowOffsetY = shadow.offsetY;
  }

  if (fillOpacity > 0) {
    if (fillType === 'gradient') {
      const endColor = b.fillGradientEnd || shadeColor(b.fillColor, -28);
      ctx.fillStyle = createAngleGradient(
        ctx,
        b.x,
        b.y,
        b.width,
        b.height,
        b.fillGradientAngle ?? 180,
        hexToRgba(b.fillColor, fillOpacity),
        hexToRgba(endColor, fillOpacity)
      );
    } else {
      const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.height);
      grad.addColorStop(0, hexToRgba(b.fillColor, fillOpacity));
      grad.addColorStop(1, hexToRgba(shadeColor(b.fillColor, -7), fillOpacity));
      ctx.fillStyle = grad;
    }
  } else {
    ctx.fillStyle = 'transparent';
  }

  if (strokeStyle === 'dashed') {
    ctx.setLineDash([8, 6]);
  } else if (strokeStyle === 'dotted') {
    ctx.setLineDash([2, 6]);
  }

  const variety = (b.variety ?? 50) / 100; // 0..1
  const roundness = (b.roundness ?? 68) / 100; // 0 (kotak) .. 1 (oval/bulat penuh)
  // Superellipse exponent: roundness 1 => 2.0 (oval penuh), 0.68 => ~2.5 (comic squircle), 0 => 9.0 (kotak tegas)
  const superN = 2 + Math.pow(1 - roundness, 2.2) * 8;
  const densityVal = b.bumpDensity; // optional explicit 4..48
  const depthFactor = (b.bumpDepth ?? 50) / 50; // 0.2..2.0 (default 1.0)
  const tailType = b.tailType ?? (b.kind === 'thought' ? 'bubble' : b.kind === 'robot' ? 'zigzag' : 'curved');
  const tailHalfGap =
    b.tailWidth === 'thin' ? 0.14 : b.tailWidth === 'wide' ? 0.35 : 0.23;

  const traceShape = (jitterAmp = 0, seed = 1) => {
    const effJitter = jitterAmp * depthFactor;
    const sketchSegs = Math.max(4, Math.round(densityVal ?? 12));

    if (b.kind === 'caption') {
      if (effJitter > 0) {
        traceJitteredRect(ctx, b.x, b.y, b.width, b.height, effJitter, seed, sketchSegs);
      } else {
        const maxR = Math.min(b.width, b.height) / 2;
        const r = b.roundness !== undefined ? maxR * roundness : 6;
        ctx.beginPath();
        ctx.moveTo(b.x + r, b.y);
        ctx.lineTo(b.x + b.width - r, b.y);
        ctx.quadraticCurveTo(b.x + b.width, b.y, b.x + b.width, b.y + r);
        ctx.lineTo(b.x + b.width, b.y + b.height - r);
        ctx.quadraticCurveTo(b.x + b.width, b.y + b.height, b.x + b.width - r, b.y + b.height);
        ctx.lineTo(b.x + r, b.y + b.height);
        ctx.quadraticCurveTo(b.x, b.y + b.height, b.x, b.y + b.height - r);
        ctx.lineTo(b.x, b.y + r);
        ctx.quadraticCurveTo(b.x, b.y, b.x + r, b.y);
        ctx.closePath();
      }
    } else if (b.kind === 'scream' || b.kind === 'exclamation2') {
      // Comic Life Exclamation & Exclamation 2:
      // Sweeping CONCAVE quadratic curves between bold, asymmetric sharp spikes!
      const isV2 = b.kind === 'exclamation2';
      const spikeCount = Math.max(
        5,
        Math.round(densityVal ?? (isV2 ? 8 : 12) + variety * 8)
      );
      const tailAngle = ((Math.atan2(b.tailY - cy, b.tailX - cx) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

      const tips: Array<{ x: number; y: number; angle: number }> = [];
      for (let i = 0; i < spikeCount; i++) {
        const baseA = (i / spikeCount) * Math.PI * 2;
        const aJitter = isV2 ? Math.sin(i * 2.9 + variety * 5) * 0.12 : Math.sin(i * 3.7 + variety * 4) * 0.05;
        const angle = baseA + aJitter;
        const rVar =
          1 +
          (isV2
            ? (0.04 + ((i * 53 + Math.round(variety * 17)) % 10) * 0.032) * depthFactor
            : (0.04 + ((i * 37 + Math.round(variety * 11)) % 10) * 0.02) * depthFactor);
        tips.push({
          x: cx + Math.cos(angle) * rx * rVar,
          y: cy + Math.sin(angle) * ry * rVar,
          angle: ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
        });
      }

      let tailGapIdx = -1;
      if (b.showTail && tailType !== 'bubble') {
        let bestDiff = Infinity;
        for (let i = 0; i < tips.length; i++) {
          const midA = ((i + 0.5) / spikeCount) * Math.PI * 2;
          const diff = Math.abs(Math.atan2(Math.sin(tailAngle - midA), Math.cos(tailAngle - midA)));
          if (diff < bestDiff) {
            bestDiff = diff;
            tailGapIdx = i;
          }
        }
      }

      ctx.beginPath();
      ctx.moveTo(tips[0].x, tips[0].y);
      for (let i = 0; i < tips.length; i++) {
        const curr = tips[i];
        const next = tips[(i + 1) % tips.length];
        const midAngle = Math.atan2(
          (curr.y + next.y) / 2 - cy,
          (curr.x + next.x) / 2 - cx
        );
        const baseValley = isV2 ? 0.34 : 0.26;
        const valleyDepth = Math.max(0.42, 1 - baseValley * depthFactor);
        const vx = cx + Math.cos(midAngle) * rx * valleyDepth;
        const vy = cy + Math.sin(midAngle) * ry * valleyDepth;

        if (i === tailGapIdx && b.showTail && tailType !== 'bubble') {
          const sway =
            tailType === 'straight'
              ? 0
              : typeof b.tailCurve === 'number'
              ? b.tailCurve
              : 16;
          const perp = tailAngle + Math.PI / 2;
          const c1x = (curr.x + b.tailX) / 2 + Math.cos(perp) * sway * 0.45;
          const c1y = (curr.y + b.tailY) / 2 + Math.sin(perp) * sway * 0.45;
          const c2x = (next.x + b.tailX) / 2 + Math.cos(perp) * sway * 0.15;
          const c2y = (next.y + b.tailY) / 2 + Math.sin(perp) * sway * 0.15;
          ctx.quadraticCurveTo(vx, vy, vx, vy);
          ctx.quadraticCurveTo(c1x, c1y, b.tailX, b.tailY);
          ctx.quadraticCurveTo(c2x, c2y, next.x, next.y);
        } else {
          ctx.quadraticCurveTo(vx, vy, next.x, next.y);
        }
      }
      ctx.closePath();
    } else if (b.kind === 'rough' || b.kind === 'rough2' || b.kind === 'buzz') {
      const steps = Math.max(
        8,
        Math.round((densityVal ? densityVal * 2 : (b.kind === 'buzz' ? 36 : 22) + variety * 16))
      );
      const baseAmp = b.kind === 'buzz' ? 0.14 : b.kind === 'rough2' ? 0.11 : 0.065;
      const amp = Math.min(0.28, baseAmp * depthFactor);
      const tailAngle = Math.atan2(b.tailY - cy, b.tailX - cx);
      let tailInserted = false;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const nextA = ((i + 1) / steps) * Math.PI * 2;
        const wave =
          b.kind === 'buzz'
            ? (i % 2 === 0 ? 1 + amp : 1 - amp)
            : 1 + Math.sin(i * (b.kind === 'rough2' ? 2.7 : 1.9) + variety * 6) * amp;
        const pt = superellipsePoint(cx, cy, rx * wave, ry * wave, a);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);

        if (b.showTail && tailType !== 'bubble' && !tailInserted) {
          const normT = ((tailAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (normT >= a && normT < nextA) {
            ctx.lineTo(b.tailX, b.tailY);
            tailInserted = true;
          }
        }
      }
      ctx.closePath();
    } else if (b.kind === 'robot') {
      const cut = Math.min(22, b.width * 0.14, b.height * 0.22);
      ctx.beginPath();
      ctx.moveTo(b.x + cut, b.y);
      ctx.lineTo(b.x + b.width - cut, b.y);
      ctx.lineTo(b.x + b.width, b.y + cut);
      ctx.lineTo(b.x + b.width, b.y + b.height - cut);
      ctx.lineTo(b.x + b.width - cut, b.y + b.height);
      if (b.showTail && tailType !== 'bubble') {
        const mx = Math.max(b.x + cut + 16, Math.min(b.x + b.width - cut - 16, b.tailX));
        ctx.lineTo(mx + 14, b.y + b.height);
        ctx.lineTo(b.tailX, b.tailY);
        ctx.lineTo(mx - 14, b.y + b.height);
      }
      ctx.lineTo(b.x + cut, b.y + b.height);
      ctx.lineTo(b.x, b.y + b.height - cut);
      ctx.lineTo(b.x, b.y + cut);
      ctx.closePath();
    } else if (b.kind === 'square' || b.kind === 'tv') {
      const maxR = Math.min(b.width, b.height) * 0.48;
      const r =
        b.roundness !== undefined
          ? maxR * roundness
          : b.kind === 'tv'
          ? Math.min(34, b.height * 0.36)
          : 14;
      ctx.beginPath();
      ctx.moveTo(b.x + r, b.y);
      if (b.kind === 'tv') {
        ctx.quadraticCurveTo(cx, b.y - 8, b.x + b.width - r, b.y);
      } else {
        ctx.lineTo(b.x + b.width - r, b.y);
      }
      ctx.quadraticCurveTo(b.x + b.width, b.y, b.x + b.width, b.y + r);
      if (b.kind === 'tv') {
        ctx.quadraticCurveTo(b.x + b.width + 8, cy, b.x + b.width, b.y + b.height - r);
      } else {
        ctx.lineTo(b.x + b.width, b.y + b.height - r);
      }
      ctx.quadraticCurveTo(b.x + b.width, b.y + b.height, b.x + b.width - r, b.y + b.height);
      if (b.showTail && tailType !== 'bubble') {
        const mx = Math.max(b.x + r + 16, Math.min(b.x + b.width - r - 16, b.tailX));
        ctx.lineTo(mx + 14, b.y + b.height);
        ctx.lineTo(b.tailX, b.tailY);
        ctx.lineTo(mx - 14, b.y + b.height);
      } else if (b.kind === 'tv') {
        ctx.quadraticCurveTo(cx, b.y + b.height + 8, b.x + r, b.y + b.height);
      }
      ctx.lineTo(b.x + r, b.y + b.height);
      ctx.quadraticCurveTo(b.x, b.y + b.height, b.x, b.y + b.height - r);
      if (b.kind === 'tv') {
        ctx.quadraticCurveTo(b.x - 8, cy, b.x, b.y + r);
      } else {
        ctx.lineTo(b.x, b.y + r);
      }
      ctx.quadraticCurveTo(b.x, b.y, b.x + r, b.y);
      ctx.closePath();
    } else if (b.kind === 'thought') {
      const bumps = Math.max(5, Math.round(densityVal ?? 10 + variety * 8));
      ctx.beginPath();
      for (let i = 0; i < bumps; i++) {
        const a1 = (i / bumps) * Math.PI * 2;
        const a2 = ((i + 1) / bumps) * Math.PI * 2;
        const am = (a1 + a2) / 2;
        const j = effJitter > 0 ? Math.sin(i * 4.3 + seed) * effJitter : 0;
        const puff = 1 + (0.14 + Math.sin(i * 2.1 + variety * 6) * 0.05) * depthFactor;
        const x1 = cx + Math.cos(a1) * rx * 0.92 + j;
        const y1 = cy + Math.sin(a1) * ry * 0.92 + j;
        const cpx = cx + Math.cos(am) * rx * puff;
        const cpy = cy + Math.sin(am) * ry * puff;
        const x2 = cx + Math.cos(a2) * rx * 0.92 + j;
        const y2 = cy + Math.sin(a2) * ry * 0.92 + j;
        if (i === 0) ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cpx, cpy, x2, y2);
      }
      ctx.closePath();
    } else {
      drawUnifiedSpeechPath(
        ctx,
        cx,
        cy,
        rx,
        ry,
        b.tailX,
        b.tailY,
        b.showTail && tailType !== 'bubble',
        effJitter,
        seed,
        tailType === 'straight' ? 0 : b.tailCurve,
        tailHalfGap,
        tailType === 'zigzag',
        densityVal,
        superN
      );
    }
  };

  // 1..4 Balloon shell (fill + strokes + dots + extra tails) with independent balloonOpacity
  const shellAlpha = (b.balloonOpacity ?? 100) / 100;
  ctx.save();
  ctx.globalAlpha *= shellAlpha;

  // 1. Secondary Outer Outline (Comic Life Outlines: 2)
  if (strokeEnabled && b.strokeWidth > 0 && b.outlines === 2) {
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = b.outerStrokeColor || '#000000';
    ctx.lineWidth = b.strokeWidth * 2.2;
    traceShape(0, 1);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Fill
  if (fillOpacity > 0) {
    traceShape(0, 1);
    ctx.fill();
  }
  ctx.shadowColor = 'transparent';

  // 3. Primary Stroke (11 Comic Life-style artistic brushes)
  if (strokeEnabled && b.strokeWidth > 0) {
    ctx.save();
    ctx.strokeStyle = b.strokeColor;
    ctx.lineJoin = lineJoin;
    ctx.lineCap = 'round';
    if (strokeStyle === 'dashed') {
      ctx.setLineDash([10, 6]);
      ctx.lineWidth = b.strokeWidth;
      traceShape(0, 1);
      ctx.stroke();
    } else if (strokeStyle === 'dotted') {
      ctx.setLineDash([2, 6]);
      ctx.lineWidth = b.strokeWidth;
      traceShape(0, 1);
      ctx.stroke();
    } else if (strokeStyle === 'chalk') {
      ctx.lineWidth = Math.max(1.5, b.strokeWidth * 0.9);
      ctx.setLineDash([7, 2, 4, 1.5]);
      traceShape(1.8, 1);
      ctx.stroke();
      ctx.globalAlpha *= 0.72;
      ctx.lineWidth = Math.max(1, b.strokeWidth * 0.55);
      ctx.setLineDash([3, 3]);
      traceShape(2.6, 5);
      ctx.stroke();
    } else if (strokeStyle === 'charcoal') {
      ctx.lineWidth = Math.max(1.5, b.strokeWidth * 1.05);
      traceShape(2.0, 2);
      ctx.stroke();
      ctx.globalAlpha *= 0.65;
      ctx.setLineDash([5, 2]);
      ctx.lineWidth = Math.max(1, b.strokeWidth * 0.6);
      traceShape(3.2, 7);
      ctx.stroke();
    } else if (strokeStyle === 'brush-heavy') {
      ctx.lineWidth = b.strokeWidth * 1.25;
      traceShape(1.4, 3);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, b.strokeWidth * 0.5);
      traceShape(2.4, 8);
      ctx.stroke();
    } else if (strokeStyle === 'sketch') {
      ctx.lineWidth = Math.max(1, b.strokeWidth * 0.68);
      traceShape(2.2, 1);
      ctx.stroke();
      traceShape(2.9, 3);
      ctx.stroke();
    } else if (strokeStyle === 'dry-brush') {
      ctx.lineWidth = Math.max(1, b.strokeWidth * 0.52);
      ctx.setLineDash([24, 3, 14, 2]);
      traceShape(1.6, 1);
      ctx.stroke();
      ctx.setLineDash([18, 4, 10, 3]);
      traceShape(2.6, 4);
      ctx.stroke();
      ctx.globalAlpha *= 0.7;
      ctx.lineWidth = Math.max(0.8, b.strokeWidth * 0.35);
      ctx.setLineDash([12, 5, 8, 4]);
      traceShape(3.5, 9);
      ctx.stroke();
    } else if (strokeStyle === 'splatter') {
      ctx.lineWidth = Math.max(1, b.strokeWidth * 0.55);
      ctx.setLineDash([4, 3, 2, 2]);
      traceShape(2.4, 2);
      ctx.stroke();
      ctx.setLineDash([]);
      drawSplatterPerimeter(ctx, b, cx, cy, rx, ry);
    } else if (strokeStyle === 'broken-ink') {
      ctx.lineWidth = Math.max(1.2, b.strokeWidth * 0.85);
      ctx.setLineDash([4, 6, 11, 7, 2, 5, 8, 9]);
      traceShape(1.8, 6);
      ctx.stroke();
    } else if (strokeStyle === 'marker') {
      ctx.lineCap = 'butt';
      ctx.lineWidth = b.strokeWidth * 1.15;
      traceShape(0.9, 2);
      ctx.stroke();
    } else {
      ctx.lineWidth = b.strokeWidth;
      traceShape(0, 1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Bubble trailing dots (for Thought OR any balloon with tailType === 'bubble')
  if (b.showTail && tailType === 'bubble' && b.kind !== 'caption') {
    const drawDotTrail = (tx: number, ty: number) => {
      const angle = Math.atan2(ty - cy, tx - cx);
      const edgeX = cx + Math.cos(angle) * rx * 1.04;
      const edgeY = cy + Math.sin(angle) * ry * 1.04;
      const dist = Math.hypot(tx - edgeX, ty - edgeY);
      const dots =
        dist > 55
          ? [
              { t: 0.14, r: 8.5 },
              { t: 0.36, r: 6.8 },
              { t: 0.58, r: 5.4 },
              { t: 0.78, r: 4.2 },
              { t: 0.96, r: 3.2 },
            ]
          : [
              { t: 0.22, r: 8.5 },
              { t: 0.6, r: 6 },
              { t: 0.95, r: 4 },
            ];
      for (const dot of dots) {
        const px = edgeX + (tx - edgeX) * dot.t;
        const py = edgeY + (ty - edgeY) * dot.t;
        ctx.beginPath();
        ctx.arc(px, py, dot.r, 0, Math.PI * 2);
        if (fillOpacity > 0) ctx.fill();
        if (strokeEnabled && b.strokeWidth > 0) ctx.stroke();
      }
    };
    drawDotTrail(b.tailX, b.tailY);
    for (const et of b.extraTails ?? []) {
      drawDotTrail(et.x, et.y);
    }
  } else if (b.showTail && (b.extraTails?.length ?? 0) > 0 && b.kind !== 'caption') {
    // Draw additional pointer tails (Comic Life "Add Tail")
    for (const et of b.extraTails!) {
      const angle = Math.atan2(et.y - cy, et.x - cx);
      const perp = angle + Math.PI / 2;
      const p1 = superellipsePoint(cx, cy, rx * 0.85, ry * 0.85, angle - tailHalfGap * 0.85);
      const p2 = superellipsePoint(cx, cy, rx * 0.85, ry * 0.85, angle + tailHalfGap * 0.85);
      const sway = tailType === 'straight' ? 0 : et.curve;
      const c1x = (p1.x + et.x) / 2 + Math.cos(perp) * sway;
      const c1y = (p1.y + et.y) / 2 + Math.sin(perp) * sway;
      const c2x = (p2.x + et.x) / 2 + Math.cos(perp) * sway * 0.25;
      const c2y = (p2.y + et.y) / 2 + Math.sin(perp) * sway * 0.25;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(c1x, c1y, et.x, et.y);
      ctx.quadraticCurveTo(c2x, c2y, p2.x, p2.y);
      ctx.closePath();
      if (fillOpacity > 0) ctx.fill();
      if (strokeEnabled && b.strokeWidth > 0) ctx.stroke();
    }
  }
  ctx.restore(); // end balloonOpacity shell scope

  // 5. Wrapped text + optional multi-style Subteks with independent textOpacity
  ctx.save();
  ctx.globalAlpha *= (b.textOpacity ?? 100) / 100;
  ctx.shadowColor = 'transparent';
  ctx.setLineDash([]);
  const weight = (b.fontBold ?? true) ? '700' : '400';
  const italic = b.fontItalic ? 'italic ' : '';
  const mainFont = `${italic}${weight} ${b.fontSize}px "${b.fontFamily}", sans-serif`;
  ctx.font = mainFont;
  const align = b.textAlign ?? 'center';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  if ('letterSpacing' in ctx && typeof b.letterSpacing === 'number') {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${b.letterSpacing}px`;
  }

  const padX = b.kind === 'caption' ? 14 : 24;
  const maxWidth = Math.max(30, b.width - padX * 2);
  const rawText = b.uppercase ? String(b.text ?? '').toUpperCase() : String(b.text ?? '');
  const lines = wrapText(ctx, rawText, maxWidth);
  const lineHeight = b.fontSize * (b.lineHeight ?? 1.18);

  // Measure optional subtitle lines
  const hasSub = Boolean(b.subText && b.subText.trim().length > 0);
  const subSize = b.subFontSize ?? Math.max(10, Math.round(b.fontSize * 0.65));
  const subLineHeight = subSize * 1.22;
  let subLines: string[] = [];
  const subFont = `${b.subItalic ? 'italic ' : ''}600 ${subSize}px "${b.fontFamily}", sans-serif`;
  if (hasSub) {
    ctx.font = subFont;
    subLines = wrapText(ctx, b.subText!, maxWidth);
  }

  const mainH = lines.length * lineHeight;
  const subGap = hasSub ? 5 : 0;
  const subH = subLines.length * subLineHeight;
  const totalH = mainH + subGap + subH;
  const startY = cy - totalH / 2 + lineHeight / 2;
  const textX =
    align === 'left' ? b.x + padX : align === 'right' ? b.x + b.width - padX : cx;

  const textFillStyle =
    b.textFillType === 'gradient'
      ? createAngleGradient(
          ctx,
          b.x + padX,
          startY - lineHeight / 2,
          maxWidth,
          Math.max(lineHeight, mainH),
          b.textGradientAngle ?? 180,
          b.textColor,
          b.textGradientEnd || '#f97316'
        )
      : b.textColor;

  ctx.font = mainFont;
  lines.forEach((line, i) => {
    const ly = startY + i * lineHeight;
    if ((b.textStrokeWidth ?? 0) > 0) {
      ctx.strokeStyle = b.textStrokeColor || '#ffffff';
      ctx.lineWidth = b.textStrokeWidth!;
      ctx.strokeText(line, textX, ly, maxWidth + 8);
    }
    ctx.fillStyle = textFillStyle;
    ctx.fillText(line, textX, ly, maxWidth + 8);
  });

  if (hasSub) {
    ctx.font = subFont;
    const subStartY = cy - totalH / 2 + mainH + subGap + subLineHeight / 2;
    ctx.fillStyle = b.subTextColor || '#94a3b8';
    subLines.forEach((line, i) => {
      const ly = subStartY + i * subLineHeight;
      ctx.fillText(line, textX, ly, maxWidth + 8);
    });
  }

  ctx.restore(); // end textOpacity scope
  ctx.restore();
}

function traceJitteredRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  amp: number,
  seed: number,
  segs = 10
) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    ctx.lineTo(x + w * t, y + Math.sin(i * 3.1 + seed) * amp);
  }
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    ctx.lineTo(x + w + Math.cos(i * 2.7 + seed) * amp, y + h * t);
  }
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    ctx.lineTo(x + w * (1 - t), y + h + Math.sin(i * 3.7 + seed) * amp);
  }
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    ctx.lineTo(x + Math.cos(i * 2.9 + seed) * amp, y + h * (1 - t));
  }
  ctx.closePath();
}

function drawSplatterPerimeter(
  ctx: CanvasRenderingContext2D,
  b: SpeechBalloon,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  ctx.save();
  ctx.fillStyle = b.strokeColor;
  const count = 85;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const pt =
      b.kind === 'caption'
        ? {
            x: b.x + b.width * (0.5 + 0.5 * Math.cos(a)),
            y: b.y + b.height * (0.5 + 0.5 * Math.sin(a)),
          }
        : superellipsePoint(cx, cy, rx, ry, a);
    const jx = Math.sin(i * 19.3) * (b.strokeWidth * 0.9);
    const jy = Math.cos(i * 23.7) * (b.strokeWidth * 0.9);
    const r = 1 + ((i * 7) % 4) * 0.7;
    ctx.beginPath();
    ctx.arc(pt.x + jx, pt.y + jy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function superellipsePoint(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angle: number,
  n = 2.35
) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const exp = 2 / n;
  const x = cx + rx * Math.sign(cos) * Math.pow(Math.abs(cos), exp);
  const y = cy + ry * Math.sign(sin) * Math.pow(Math.abs(sin), exp);
  return { x, y };
}

function drawUnifiedSpeechPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tx: number,
  ty: number,
  showTail: boolean,
  jitterAmp = 0,
  seed = 1,
  tailCurve?: number,
  halfGap = 0.23,
  zigzag = false,
  bumpDensity?: number,
  superN = 2.35
) {
  const steps = bumpDensity ? Math.max(18, Math.round(bumpDensity * 3)) : 72;
  ctx.beginPath();

  if (!showTail) {
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const pt = superellipsePoint(cx, cy, rx, ry, a, superN);
      const j = jitterAmp > 0 ? Math.sin(i * 1.9 + seed) * jitterAmp : 0;
      if (i === 0) ctx.moveTo(pt.x + j, pt.y + j);
      else ctx.lineTo(pt.x + j, pt.y + j);
    }
    ctx.closePath();
    return;
  }

  const tailAngle = Math.atan2(ty - cy, tx - cx);
  const startAngle = tailAngle + halfGap;
  const endAngle = tailAngle + Math.PI * 2 - halfGap;

  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (i / steps) * (endAngle - startAngle);
    const pt = superellipsePoint(cx, cy, rx, ry, a, superN);
    const j = jitterAmp > 0 ? Math.sin(i * 1.9 + seed) * jitterAmp : 0;
    if (i === 0) ctx.moveTo(pt.x + j, pt.y + j);
    else ctx.lineTo(pt.x + j, pt.y + j);
  }

  const pEnd = superellipsePoint(cx, cy, rx, ry, endAngle, superN);
  const pStart = superellipsePoint(cx, cy, rx, ry, startAngle, superN);
  const perp = tailAngle + Math.PI / 2;

  if (zigzag) {
    const mx1 = pEnd.x + (tx - pEnd.x) * 0.42 + Math.cos(perp) * 14;
    const my1 = pEnd.y + (ty - pEnd.y) * 0.42 + Math.sin(perp) * 14;
    const mx2 = pEnd.x + (tx - pEnd.x) * 0.52 - Math.cos(perp) * 8;
    const my2 = pEnd.y + (ty - pEnd.y) * 0.52 - Math.sin(perp) * 8;
    const bx1 = pStart.x + (tx - pStart.x) * 0.48 - Math.cos(perp) * 14;
    const by1 = pStart.y + (ty - pStart.y) * 0.48 - Math.sin(perp) * 14;
    const bx2 = pStart.x + (tx - pStart.x) * 0.36 + Math.cos(perp) * 8;
    const by2 = pStart.y + (ty - pStart.y) * 0.36 + Math.sin(perp) * 8;
    ctx.lineTo(mx1, my1);
    ctx.lineTo(mx2, my2);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx1, by1);
    ctx.lineTo(bx2, by2);
    ctx.lineTo(pStart.x, pStart.y);
  } else {
    const dist = Math.hypot(tx - cx, ty - cy);
    const sway = typeof tailCurve === 'number' ? tailCurve : Math.min(26, dist * 0.16);

    // Balanced control points on both sides of the tail so positive & negative curves never pinch
    const cpInX = (pEnd.x + tx) / 2 + Math.cos(perp) * sway;
    const cpInY = (pEnd.y + ty) / 2 + Math.sin(perp) * sway;
    const cpOutX = (pStart.x + tx) / 2 + Math.cos(perp) * (sway * 0.62);
    const cpOutY = (pStart.y + ty) / 2 + Math.sin(perp) * (sway * 0.62);

    ctx.quadraticCurveTo(cpInX, cpInY, tx, ty);
    ctx.quadraticCurveTo(cpOutX, cpOutY, pStart.x, pStart.y);
  }
  ctx.closePath();
}

function shadeColor(hex: string, percent: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + percent));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + percent));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    lines.push(current);
  }
  return lines;
}
