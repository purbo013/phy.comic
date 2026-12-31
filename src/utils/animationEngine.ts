import {
  ComicPage,
  ComicPanel,
  ElementAnimation,
  LetteringSFX,
  SpeechBalloon,
} from '../types/comic';
import { drawBalloonOnContext } from './balloonGeometry';
import {
  drawLetteringOnContext,
  drawPageBackground,
  drawPanelOnContext,
  preloadPageImages,
} from './renderPage';

interface AnimatedTransform {
  alpha: number;
  dx: number;
  dy: number;
  scale: number;
  rotDeg: number;
  progress: number; // 0..1 clamped animation progress
  visible: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function evaluateAnimation(
  anim: ElementAnimation | undefined,
  timeSec: number
): AnimatedTransform {
  if (!anim || anim.preset === 'none') {
    return { alpha: 1, dx: 0, dy: 0, scale: 1, rotDeg: 0, progress: 1, visible: true };
  }

  const delay = Math.max(0, anim.delay || 0);
  const dur = Math.max(0.15, anim.duration || 0.8);
  const intensity = (anim.intensity ?? 60) / 60; // 1.0 at default 60
  const localT = timeSec - delay;

  const isEntrance =
    anim.preset === 'pop' ||
    anim.preset === 'fade' ||
    anim.preset === 'slide-up' ||
    anim.preset === 'slide-left' ||
    anim.preset === 'impact' ||
    anim.preset === 'typewriter';

  if (localT < 0) {
    if (isEntrance) {
      return { alpha: 0, dx: 0, dy: 0, scale: 1, rotDeg: 0, progress: 0, visible: false };
    }
    return { alpha: 1, dx: 0, dy: 0, scale: 1, rotDeg: 0, progress: 0, visible: true };
  }

  const rawP = Math.min(1, localT / dur);

  switch (anim.preset) {
    case 'pop': {
      const s = Math.max(0.01, easeOutBack(rawP));
      return { alpha: Math.min(1, rawP * 2.5), dx: 0, dy: 0, scale: s, rotDeg: 0, progress: rawP, visible: true };
    }
    case 'fade': {
      return { alpha: easeOutCubic(rawP), dx: 0, dy: 0, scale: 1, rotDeg: 0, progress: rawP, visible: true };
    }
    case 'slide-up': {
      const e = easeOutCubic(rawP);
      return { alpha: e, dx: 0, dy: (1 - e) * 65 * intensity, scale: 1, rotDeg: 0, progress: rawP, visible: true };
    }
    case 'slide-left': {
      const e = easeOutCubic(rawP);
      return { alpha: e, dx: (1 - e) * 85 * intensity, dy: 0, scale: 1, rotDeg: 0, progress: rawP, visible: true };
    }
    case 'impact': {
      const e = easeOutBack(rawP);
      const scale = 2.1 - 1.1 * e;
      return { alpha: Math.min(1, rawP * 4), dx: 0, dy: 0, scale: Math.max(0.5, scale), rotDeg: 0, progress: rawP, visible: true };
    }
    case 'shake': {
      const active = anim.loop || localT <= dur;
      const decay = anim.loop ? 1 : Math.max(0, 1 - rawP * 0.4);
      const amp = active ? 8 * intensity * decay : 0;
      const dx = Math.sin(localT * 52) * amp;
      const dy = Math.cos(localT * 61) * amp * 0.7;
      const rotDeg = Math.sin(localT * 44) * 2.4 * intensity * (active ? decay : 0);
      return { alpha: 1, dx, dy, scale: 1, rotDeg, progress: rawP, visible: true };
    }
    case 'float': {
      const dy = Math.sin(localT * 3.1) * 9 * intensity;
      const rotDeg = Math.sin(localT * 2.1) * 1.4 * intensity;
      return { alpha: 1, dx: 0, dy, scale: 1, rotDeg, progress: rawP, visible: true };
    }
    case 'pulse': {
      const active = anim.loop || localT <= dur;
      const s = active ? 1 + Math.sin(localT * 7.5) * 0.085 * intensity : 1;
      return { alpha: 1, dx: 0, dy: 0, scale: s, rotDeg: 0, progress: rawP, visible: true };
    }
    case 'typewriter': {
      return { alpha: Math.min(1, rawP * 5), dx: 0, dy: 0, scale: 1, rotDeg: 0, progress: rawP, visible: true };
    }
    case 'ken-burns-in':
    case 'ken-burns-out': {
      return { alpha: 1, dx: 0, dy: 0, scale: 1, rotDeg: 0, progress: rawP, visible: true };
    }
    default:
      return { alpha: 1, dx: 0, dy: 0, scale: 1, rotDeg: 0, progress: 1, visible: true };
  }
}

export function drawAnimatedPageOnContext(
  ctx: CanvasRenderingContext2D,
  page: ComicPage,
  loadedImages: Map<string, HTMLImageElement>,
  timeSec: number | null
) {
  drawPageBackground(ctx, page);

  const isPlaying = timeSec !== null;

  // 1. Panels
  for (const panel of page.panels) {
    if (!isPlaying) {
      drawPanelOnContext(ctx, panel, loadedImages.get(panel.id));
      continue;
    }
    const anim = panel.animation;
    const tf = evaluateAnimation(anim, timeSec);
    if (!tf.visible) continue;

    let renderPanel: ComicPanel = panel;
    if (
      panel.image &&
      anim &&
      (anim.preset === 'ken-burns-in' || anim.preset === 'ken-burns-out')
    ) {
      const intensity = (anim.intensity ?? 60) / 100;
      const zoomDelta = 0.28 * intensity;
      const mult =
        anim.preset === 'ken-burns-in'
          ? 1 + zoomDelta * tf.progress
          : 1 + zoomDelta * (1 - tf.progress);
      renderPanel = {
        ...panel,
        image: { ...panel.image, scale: panel.image.scale * mult },
      };
    }

    const cx = panel.x + panel.width / 2;
    const cy = panel.y + panel.height / 2;
    ctx.save();
    ctx.globalAlpha *= tf.alpha;
    ctx.translate(cx + tf.dx, cy + tf.dy);
    if (tf.rotDeg) ctx.rotate((tf.rotDeg * Math.PI) / 180);
    if (tf.scale !== 1) ctx.scale(tf.scale, tf.scale);
    ctx.translate(-cx, -cy);
    drawPanelOnContext(ctx, renderPanel, loadedImages.get(panel.id));
    ctx.restore();
  }

  // 2. Balloons
  for (const balloon of page.balloons) {
    if (!isPlaying) {
      drawBalloonOnContext(ctx, balloon);
      continue;
    }
    const anim = balloon.animation;
    const tf = evaluateAnimation(anim, timeSec);
    if (!tf.visible) continue;

    let renderBalloon: SpeechBalloon = balloon;
    if (anim?.preset === 'typewriter') {
      const full = String(balloon.text ?? '');
      const count = Math.max(1, Math.floor(full.length * tf.progress));
      renderBalloon = { ...balloon, text: full.slice(0, count) };
    }

    const cx = balloon.x + balloon.width / 2;
    const cy = balloon.y + balloon.height / 2;
    ctx.save();
    ctx.globalAlpha *= tf.alpha;
    ctx.translate(cx + tf.dx, cy + tf.dy);
    if (tf.rotDeg) ctx.rotate((tf.rotDeg * Math.PI) / 180);
    if (tf.scale !== 1) ctx.scale(tf.scale, tf.scale);
    ctx.translate(-cx, -cy);
    drawBalloonOnContext(ctx, renderBalloon);
    ctx.restore();
  }

  // 3. Lettering SFX
  for (const sfx of page.letterings) {
    if (!isPlaying) {
      drawLetteringOnContext(ctx, sfx);
      continue;
    }
    const tf = evaluateAnimation(sfx.animation, timeSec);
    if (!tf.visible) continue;

    const renderSfx: LetteringSFX = {
      ...sfx,
      x: sfx.x + tf.dx,
      y: sfx.y + tf.dy,
      rotation: sfx.rotation + tf.rotDeg,
    };

    ctx.save();
    ctx.globalAlpha *= tf.alpha;
    if (tf.scale !== 1) {
      ctx.translate(renderSfx.x, renderSfx.y);
      ctx.scale(tf.scale, tf.scale);
      ctx.translate(-renderSfx.x, -renderSfx.y);
    }
    drawLetteringOnContext(ctx, renderSfx);
    ctx.restore();
  }
}

export async function exportPageAsVideo(
  projectTitle: string,
  page: ComicPage,
  onProgress?: (pct: number) => void
): Promise<void> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Browser ini tidak mendukung MediaRecorder untuk export video.');
  }

  const images = await preloadPageImages(page);
  const canvas = document.createElement('canvas');
  canvas.width = page.width;
  canvas.height = page.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context tidak tersedia.');

  const fps = 30;
  const totalSec = Math.max(2, Math.min(20, page.durationSec ?? 5));
  const stream = canvas.captureStream(fps);
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';

  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 6_000_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const done = new Promise<void>((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${projectTitle.replace(/\s+/g, '_')}_${page.name.replace(/\s+/g, '_')}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      resolve();
    };
  });

  recorder.start();
  const startWall = performance.now();

  await new Promise<void>((resolve) => {
    const tick = () => {
      const elapsed = (performance.now() - startWall) / 1000;
      const t = Math.min(totalSec, elapsed);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawAnimatedPageOnContext(ctx, page, images, t);
      onProgress?.(Math.min(100, Math.round((t / totalSec) * 100)));
      if (elapsed < totalSec) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(tick);
  });

  recorder.stop();
  await done;
}
