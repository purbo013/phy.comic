import { PanelFilter } from '../types/comic';

const imageCache = new Map<string, HTMLImageElement>();
const filteredCache = new Map<string, HTMLCanvasElement>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing && existing.complete) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = src;
  });
}

function clamp(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

export function getFilteredCanvas(
  img: HTMLImageElement,
  filter: PanelFilter
): HTMLImageElement | HTMLCanvasElement {
  const needsPixelPass =
    filter.preset !== 'none' || filter.brightness !== 0 || filter.contrast !== 0;
  // Return original full-resolution image directly when no filter/adjustment is active
  if (!needsPixelPass) {
    return img;
  }

  const key = `${img.src}|${filter.preset}|${filter.intensity}|${filter.brightness}|${filter.contrast}`;
  const cached = filteredCache.get(key);
  if (cached) return cached;

  // High resolution cap (2048px) so zoomed crops remain crisp even with comic filters
  const maxDim = 2048;
  const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 400) * ratio));
  const h = Math.max(1, Math.round((img.naturalHeight || 400) * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return img;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const bright = filter.brightness * 2.55;
  const contrastFactor =
    (259 * (filter.contrast * 2.55 + 255)) / (255 * (259 - filter.contrast * 2.55));
  const strength = filter.intensity / 100;

  // First pass: brightness & contrast
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp(contrastFactor * (data[i] + bright - 128) + 128);
    data[i + 1] = clamp(contrastFactor * (data[i + 1] + bright - 128) + 128);
    data[i + 2] = clamp(contrastFactor * (data[i + 2] + bright - 128) + 128);
  }

  if (filter.preset === 'posterize') {
    const levels = Math.max(2, Math.round(7 - strength * 4));
    const step = 255 / (levels - 1);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.round(data[i] / step) * step;
      data[i + 1] = Math.round(data[i + 1] / step) * step;
      data[i + 2] = Math.round(data[i + 2] / step) * step;
    }
    ctx.putImageData(imgData, 0, 0);
  } else if (filter.preset === 'mono') {
    const thresh = 128;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const ink = lum > thresh - strength * 25 ? 248 : 18;
      const mixed = lum * (1 - strength * 0.75) + ink * (strength * 0.75);
      data[i] = data[i + 1] = data[i + 2] = clamp(mixed);
    }
    ctx.putImageData(imgData, 0, 0);
  } else if (filter.preset === 'vintage') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      data[i] = clamp(r * (1 - strength * 0.7) + sr * (strength * 0.7));
      data[i + 1] = clamp(g * (1 - strength * 0.7) + sg * (strength * 0.7));
      data[i + 2] = clamp(b * (1 - strength * 0.7) + sb * (strength * 0.7));
    }
    ctx.putImageData(imgData, 0, 0);
  } else if (filter.preset === 'comic') {
    // Posterize + Sobel ink outlines
    const srcCopy = new Uint8ClampedArray(data);
    const levels = 5;
    const step = 255 / (levels - 1);
    const edgeThreshold = 115 - strength * 65;

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        const lumAt = (ox: number, oy: number) => {
          const p = ((y + oy) * w + (x + ox)) * 4;
          return 0.299 * srcCopy[p] + 0.587 * srcCopy[p + 1] + 0.114 * srcCopy[p + 2];
        };
        const gx =
          -lumAt(-1, -1) +
          lumAt(1, -1) -
          2 * lumAt(-1, 0) +
          2 * lumAt(1, 0) -
          lumAt(-1, 1) +
          lumAt(1, 1);
        const gy =
          -lumAt(-1, -1) -
          2 * lumAt(0, -1) -
          lumAt(1, -1) +
          lumAt(-1, 1) +
          2 * lumAt(0, 1) +
          lumAt(1, 1);
        const mag = Math.sqrt(gx * gx + gy * gy);

        if (mag > edgeThreshold) {
          data[idx] = 18;
          data[idx + 1] = 18;
          data[idx + 2] = 22;
        } else {
          data[idx] = Math.round(srcCopy[idx] / step) * step;
          data[idx + 1] = Math.round(srcCopy[idx + 1] / step) * step;
          data[idx + 2] = Math.round(srcCopy[idx + 2] / step) * step;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } else if (filter.preset === 'halftone') {
    // Posterize base + dot screen overlay
    const levels = 6;
    const step = 255 / (levels - 1);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.round(data[i] / step) * step;
      data[i + 1] = Math.round(data[i + 1] / step) * step;
      data[i + 2] = Math.round(data[i + 2] / step) * step;
    }
    ctx.putImageData(imgData, 0, 0);

    const cell = Math.max(6, Math.round(11 - strength * 4));
    ctx.fillStyle = `rgba(17, 17, 22, ${0.28 + strength * 0.35})`;
    for (let y = cell / 2; y < h; y += cell) {
      for (let x = cell / 2; x < w; x += cell) {
        const idx = (Math.floor(y) * w + Math.floor(x)) * 4;
        const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
        const r = (1 - lum) * (cell * 0.44);
        if (r > 0.7) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else {
    ctx.putImageData(imgData, 0, 0);
  }

  // Evict oldest if cache grows too large
  if (filteredCache.size > 40) {
    const firstKey = filteredCache.keys().next().value;
    if (firstKey) filteredCache.delete(firstKey);
  }
  filteredCache.set(key, canvas);
  return canvas;
}
