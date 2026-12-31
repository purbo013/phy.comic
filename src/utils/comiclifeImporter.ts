import {
  BalloonKind,
  ComicPage,
  ComicPanel,
  ComicProject,
  LetteringSFX,
  SpeechBalloon,
} from '../types/comic';
import { uid } from '../data/layouts';

interface TarEntry {
  name: string;
  data: Uint8Array;
}

function readAscii(bytes: Uint8Array, start: number, len: number): string {
  let out = '';
  for (let i = start; i < start + len && i < bytes.length; i++) {
    const c = bytes[i];
    if (c === 0) break;
    out += String.fromCharCode(c);
  }
  return out;
}

function parseTar(bytes: Uint8Array, startOffset: number): TarEntry[] {
  const entries: TarEntry[] = [];
  let off = startOffset;
  while (off + 512 <= bytes.length) {
    const name = readAscii(bytes, off, 100).trim();
    if (!name) break;
    const sizeStr = readAscii(bytes, off + 124, 12).trim();
    const typeFlag = readAscii(bytes, off + 156, 1);
    const size = parseInt(sizeStr, 8) || 0;
    const dataStart = off + 512;
    const dataEnd = Math.min(bytes.length, dataStart + size);
    if (typeFlag === '0' || typeFlag === '' || typeFlag === '\0') {
      entries.push({
        name,
        data: bytes.subarray(dataStart, dataEnd),
      });
    }
    off = dataStart + Math.ceil(size / 512) * 512;
  }
  return entries;
}

async function gunzipToString(gzBytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(gzBytes.byteLength);
  copy.set(gzBytes);
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).text();
}

function bytesToDataUrl(bytes: Uint8Array, mime: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(new Blob([copy], { type: mime }));
  });
}

/**
 * Pure-browser decoder for uncompressed RGB/RGBA TIFFs (both Little-Endian 'II' and Big-Endian 'MM')
 * used by Comic Life 3 for pasted images (pastedImage-*.tiff).
 */
function decodeTiffToDataUrl(bytes: Uint8Array): string | null {
  if (bytes.length < 16) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const sig = String.fromCharCode(bytes[0], bytes[1]);
  if (sig !== 'II' && sig !== 'MM') return null;
  const le = sig === 'II';
  const magic = view.getUint16(2, le);
  if (magic !== 42) return null;

  const ifdOff = view.getUint32(4, le);
  if (ifdOff + 2 > bytes.length) return null;
  const entryCount = view.getUint16(ifdOff, le);

  const readFieldValues = (type: number, count: number, valueOffsetPos: number): number[] => {
    const typeSize = type === 1 ? 1 : type === 3 ? 2 : type === 4 ? 4 : 1;
    const totalBytes = count * typeSize;
    const base = totalBytes <= 4 ? valueOffsetPos : view.getUint32(valueOffsetPos, le);
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const pos = base + i * typeSize;
      if (pos + typeSize > bytes.length) break;
      if (type === 1) out.push(view.getUint8(pos));
      else if (type === 3) out.push(view.getUint16(pos, le));
      else if (type === 4) out.push(view.getUint32(pos, le));
    }
    return out;
  };

  let width = 0;
  let height = 0;
  let compression = 1;
  let samplesPerPixel = 3;
  let stripOffsets: number[] = [];
  let stripByteCounts: number[] = [];

  for (let i = 0; i < entryCount; i++) {
    const e = ifdOff + 2 + i * 12;
    if (e + 12 > bytes.length) break;
    const tag = view.getUint16(e, le);
    const type = view.getUint16(e + 2, le);
    const count = view.getUint32(e + 4, le);
    const vals = readFieldValues(type, count, e + 8);
    if (tag === 256) width = vals[0] || 0;
    else if (tag === 257) height = vals[0] || 0;
    else if (tag === 259) compression = vals[0] || 1;
    else if (tag === 277) samplesPerPixel = vals[0] || 3;
    else if (tag === 273) stripOffsets = vals;
    else if (tag === 279) stripByteCounts = vals;
  }

  // Only uncompressed (1) RGB/RGBA supported directly without heavy native codec
  if (!width || !height || compression !== 1 || (samplesPerPixel !== 3 && samplesPerPixel !== 4)) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgData = ctx.createImageData(width, height);
  const dst = imgData.data;
  let dstIdx = 0;

  for (let s = 0; s < stripOffsets.length && dstIdx < dst.length; s++) {
    const off = stripOffsets[s];
    const len = stripByteCounts[s] ?? (bytes.length - off);
    const end = Math.min(bytes.length, off + len);
    if (samplesPerPixel === 4) {
      for (let p = off; p + 3 < end && dstIdx + 3 < dst.length; p += 4) {
        dst[dstIdx++] = bytes[p];
        dst[dstIdx++] = bytes[p + 1];
        dst[dstIdx++] = bytes[p + 2];
        dst[dstIdx++] = bytes[p + 3];
      }
    } else {
      for (let p = off; p + 2 < end && dstIdx + 3 < dst.length; p += 3) {
        dst[dstIdx++] = bytes[p];
        dst[dstIdx++] = bytes[p + 1];
        dst[dstIdx++] = bytes[p + 2];
        dst[dstIdx++] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function findDirectChild(el: Element, localName: string): Element | null {
  for (let i = 0; i < el.children.length; i++) {
    const child = el.children[i];
    if (child.localName === localName || child.tagName.endsWith(`:${localName}`)) {
      return child;
    }
  }
  return null;
}

function parseRect(el: Element | null, scale: number) {
  if (!el) return null;
  const rect = findDirectChild(el, 'rect') || el.querySelector('*');
  if (!rect) return null;
  const x = parseFloat(rect.getAttribute('pqa:x') || rect.getAttribute('x') || '0');
  const y = parseFloat(rect.getAttribute('pqa:y') || rect.getAttribute('y') || '0');
  const w = parseFloat(rect.getAttribute('pqa:w') || rect.getAttribute('w') || '120');
  const h = parseFloat(rect.getAttribute('pqa:h') || rect.getAttribute('h') || '80');
  return {
    x: Math.round(x * scale),
    y: Math.round(y * scale),
    w: Math.max(20, Math.round(w * scale)),
    h: Math.max(20, Math.round(h * scale)),
  };
}

function extractColorFromMap(el: Element, keyName: string): { hex: string; alpha: number } | null {
  const keys = el.getElementsByTagName('*');
  for (let i = 0; i < keys.length; i++) {
    const node = keys[i];
    if (
      (node.localName === 'property-key' || node.tagName.endsWith(':property-key')) &&
      node.getAttribute('pqa:value') === keyName
    ) {
      const colorNode = node.firstElementChild;
      if (!colorNode) continue;
      const r = parseFloat(colorNode.getAttribute('pqa:r') || '0');
      const g = parseFloat(colorNode.getAttribute('pqa:g') || '0');
      const b = parseFloat(colorNode.getAttribute('pqa:b') || '0');
      const a = parseFloat(colorNode.getAttribute('pqa:a') || '1');
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { hex: rgbToHex(r, g, b), alpha: Math.round(a * 100) };
      }
    }
  }
  return null;
}

function extractNumberFromMap(el: Element, keyName: string): number | null {
  const keys = el.getElementsByTagName('*');
  for (let i = 0; i < keys.length; i++) {
    const node = keys[i];
    if (
      (node.localName === 'property-key' || node.tagName.endsWith(':property-key')) &&
      node.getAttribute('pqa:value') === keyName
    ) {
      const numNode = node.firstElementChild;
      const val = parseFloat(numNode?.getAttribute('pqa:number') || '');
      if (!Number.isNaN(val)) return val;
    }
  }
  return null;
}

function extractTextFromElement(el: Element): {
  mainText: string;
  subText?: string;
  textColor?: string;
  subTextColor?: string;
  fontSize?: number;
} {
  const stringEl = findDirectChild(el, 'string');
  if (!stringEl) return { mainText: '' };

  // Handle <cl:Lettering> format: <cl:string><pq:string pqa:string="Ah!" /></cl:string>
  const pqStr = findDirectChild(stringEl, 'string');
  if (pqStr) {
    const rawAttr = pqStr.getAttribute('pqa:string') || pqStr.getAttribute('string') || '';
    if (rawAttr) {
      let decoded = rawAttr;
      try {
        decoded = decodeURIComponent(rawAttr);
      } catch {
        // keep raw if malformed percent sequence
      }
      return { mainText: decoded };
    }
  }

  const tspans: Array<{ text: string; color?: string; size?: number }> = [];
  const all = stringEl.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const n = all[i];
    if (n.localName === 'tspan' || n.tagName.endsWith(':tspan')) {
      let text = '';
      for (let c = 0; c < n.childNodes.length; c++) {
        const cn = n.childNodes[c];
        if (cn.nodeType === Node.TEXT_NODE) {
          text += cn.textContent || '';
        }
      }
      const clean = text.trim();
      if (!clean) continue;
      const fg = extractColorFromMap(n, 'pq:foreground-color');
      let size: number | undefined;
      const fontNodes = n.getElementsByTagName('*');
      for (let f = 0; f < fontNodes.length; f++) {
        if (fontNodes[f].localName === 'font' || fontNodes[f].tagName.endsWith(':font')) {
          const s = parseFloat(fontNodes[f].getAttribute('pqa:size') || '');
          if (!Number.isNaN(s) && s > 0) size = s;
        }
      }
      tspans.push({ text: clean, color: fg?.hex, size });
    }
  }

  if (tspans.length === 0) {
    return { mainText: (stringEl.textContent || '').trim() };
  }
  if (tspans.length >= 2 && tspans[0].color !== tspans[1].color) {
    return {
      mainText: tspans[0].text,
      subText: tspans.slice(1).map((t) => t.text).join('\n'),
      textColor: tspans[0].color,
      subTextColor: tspans[1].color,
      fontSize: tspans[0].size,
    };
  }
  return {
    mainText: tspans.map((t) => t.text).join('\n'),
    textColor: tspans[0].color,
    fontSize: tspans[0].size,
  };
}

function mapBalloonKind(raw: string): BalloonKind {
  const s = raw.toLowerCase();
  if (s.includes('thought')) return 'thought';
  if (s.includes('exclamation2') || s.includes('burst')) return 'exclamation2';
  if (s.includes('exclamation') || s.includes('scream')) return 'scream';
  if (s.includes('whisper')) return 'whisper';
  if (s.includes('rough2')) return 'rough2';
  if (s.includes('rough')) return 'rough';
  if (s.includes('robot')) return 'robot';
  if (s.includes('square')) return 'square';
  if (s.includes('buzz')) return 'buzz';
  if (s.includes('tv')) return 'tv';
  return 'speech';
}

export async function importComicLifeFile(file: File): Promise<{
  project: ComicProject;
  warnings: string[];
}> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const magic = readAscii(bytes, 0, 4);
  const startOffset = magic === 'fLmC' ? 8 : 0;

  const entries = parseTar(bytes, startOffset);
  const indexEntry = entries.find(
    (e) => e.name === 'index.xml.gz' || e.name.endsWith('/index.xml.gz')
  );
  if (!indexEntry) {
    throw new Error('Tidak ditemukan index.xml.gz di dalam file .comiclife.');
  }

  const xmlText = await gunzipToString(indexEntry.data);
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const warnings: string[] = [];

  // 1. Decode all embedded images in Images/* (supports PNG, JPG, WEBP, GIF, and uncompressed TIFF!)
  const imageFileDataUrls = new Map<string, string>();
  let failedTiffs = 0;
  for (const entry of entries) {
    const cleanName = entry.name.replace(/^(\.\/)?Images\//i, '');
    if (!entry.name.toLowerCase().includes('images/') || entry.name.includes('PaxHeader')) continue;
    const lower = cleanName.toLowerCase();
    try {
      if (lower.endsWith('.tiff') || lower.endsWith('.tif')) {
        const decoded = decodeTiffToDataUrl(entry.data);
        if (decoded) {
          imageFileDataUrls.set(cleanName, decoded);
        } else {
          failedTiffs++;
        }
      } else if (lower.endsWith('.png')) {
        imageFileDataUrls.set(cleanName, await bytesToDataUrl(entry.data, 'image/png'));
      } else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
        imageFileDataUrls.set(cleanName, await bytesToDataUrl(entry.data, 'image/jpeg'));
      } else if (lower.endsWith('.webp')) {
        imageFileDataUrls.set(cleanName, await bytesToDataUrl(entry.data, 'image/webp'));
      } else if (lower.endsWith('.gif')) {
        imageFileDataUrls.set(cleanName, await bytesToDataUrl(entry.data, 'image/gif'));
      }
    } catch {
      // Skip unreadable image gracefully
    }
  }
  if (failedTiffs > 0) {
    warnings.push(
      `${failedTiffs} gambar .tiff terkompresi tidak dapat didekode langsung di browser.`
    );
  }

  // 2. Map ImageManager UUIDs & OIDs -> filename -> dataUrl
  const uuidToDataUrl = new Map<string, string>();
  const oidToDataUrl = new Map<string, string>();
  const allNodes = Array.from(doc.getElementsByTagName('*'));

  for (const node of allNodes) {
    if (node.localName === 'property-key' || node.tagName.endsWith(':property-key')) {
      const keyVal = node.getAttribute('pqa:value') || '';
      const imgFile = findDirectChild(node, 'ImageFile');
      if (imgFile) {
        const nameEl = findDirectChild(imgFile, 'name');
        const strEl = nameEl?.firstElementChild;
        const fname = decodeURIComponent(strEl?.getAttribute('pqa:string') || '');
        const dataUrl = imageFileDataUrls.get(fname);
        if (dataUrl) {
          if (keyVal) uuidToDataUrl.set(keyVal, dataUrl);
          const oid = imgFile.getAttribute('pqa:oid');
          if (oid) oidToDataUrl.set(oid, dataUrl);
        }
      }
    }
  }

  for (const node of allNodes) {
    if (node.localName === 'ImageHandle' || node.tagName.endsWith(':ImageHandle')) {
      const idEl = findDirectChild(node, 'imageID');
      const idStr = decodeURIComponent(idEl?.firstElementChild?.getAttribute('pqa:string') || '');
      const url = uuidToDataUrl.get(idStr) || imageFileDataUrls.get(idStr);
      const oid = node.getAttribute('pqa:oid');
      if (url && oid) oidToDataUrl.set(oid, url);
    }
  }

  const resolveImageForElement = (el: Element): string | undefined => {
    const sub = el.getElementsByTagName('*');
    for (let i = 0; i < sub.length; i++) {
      const n = sub[i];
      if (n.localName === 'imageID' || n.tagName.endsWith(':imageID')) {
        const idStr = decodeURIComponent(n.firstElementChild?.getAttribute('pqa:string') || '');
        const hit = uuidToDataUrl.get(idStr) || imageFileDataUrls.get(idStr);
        if (hit) return hit;
      }
      if (n.localName === 'object-ref' || n.tagName.endsWith(':object-ref')) {
        const oid = n.getAttribute('pqa:oid') || '';
        const hit = oidToDataUrl.get(oid);
        if (hit) return hit;
      }
    }
    return undefined;
  };

  const pagesEl = allNodes.filter(
    (el) => el.localName === 'Page' || el.tagName.endsWith(':Page')
  );

  const pages: ComicPage[] = [];
  const SCALE = 2; // Scale Comic Life points -> crisp 2x pixels

  pagesEl.forEach((pageEl, idx) => {
    const phys = findDirectChild(pageEl, 'physicalSize') || findDirectChild(pageEl, 'size');
    const sizeNode = phys?.firstElementChild;
    const rawW = parseFloat(sizeNode?.getAttribute('pqa:w') || '400');
    const rawH = parseFloat(sizeNode?.getAttribute('pqa:h') || '560');
    const pageW = Math.round(rawW * SCALE);
    const pageH = Math.round(rawH * SCALE);

    const panels: ComicPanel[] = [];
    const balloons: SpeechBalloon[] = [];
    const letterings: LetteringSFX[] = [];

    const elementsArr = findDirectChild(pageEl, 'elements')?.firstElementChild;
    const items = elementsArr ? Array.from(elementsArr.children) : [];

    for (const item of items) {
      const local = item.localName || item.tagName.split(':').pop() || '';
      const frame = parseRect(findDirectChild(item, 'frame'), SCALE);

      if (local === 'Panel' && frame) {
        const bg = extractColorFromMap(item, 'fill_color');
        const stroke = extractColorFromMap(item, 'stroke_color');
        const strokeW = extractNumberFromMap(item, 'stroke_width');
        const imgSrc = resolveImageForElement(item);
        panels.push({
          id: uid('panel'),
          x: frame.x,
          y: frame.y,
          width: frame.w,
          height: frame.h,
          borderColor: stroke?.hex ?? '#111111',
          borderWidth: strokeW !== null ? Math.round(strokeW * SCALE) : 4,
          cornerRadius: 4,
          backgroundColor: bg?.hex ?? '#18181b',
          fillOpacity: bg?.alpha ?? 100,
          image: imgSrc
            ? { src: imgSrc, offsetX: 0, offsetY: 0, scale: 1, rotation: 0 }
            : undefined,
          filter: { preset: 'none', intensity: 75, brightness: 0, contrast: 0 },
        });
      } else if ((local === 'Photo' || local === 'Image') && frame) {
        const imgSrc = resolveImageForElement(item);
        if (imgSrc) {
          panels.push({
            id: uid('panel'),
            x: frame.x,
            y: frame.y,
            width: frame.w,
            height: frame.h,
            borderColor: '#111111',
            borderWidth: 0,
            cornerRadius: 0,
            backgroundColor: '#18181b',
            fillOpacity: 0,
            image: { src: imgSrc, offsetX: 0, offsetY: 0, scale: 1, rotation: 0 },
            filter: { preset: 'none', intensity: 75, brightness: 0, contrast: 0 },
          });
        }
      } else if (local === 'Caption' && frame) {
        const textInfo = extractTextFromElement(item);
        const fill = extractColorFromMap(item, 'fill_color');
        const stroke = extractColorFromMap(item, 'stroke_color');
        const strokeW = extractNumberFromMap(item, 'stroke_width');
        balloons.push({
          id: uid('balloon'),
          kind: 'caption',
          x: frame.x,
          y: frame.y,
          width: frame.w,
          height: frame.h,
          tailX: frame.x + frame.w / 2,
          tailY: frame.y + frame.h + 30,
          showTail: false,
          text: textInfo.mainText || 'Caption',
          subText: textInfo.subText,
          subTextColor: textInfo.subTextColor,
          fontFamily: 'Comic Neue',
          fontSize: Math.max(12, Math.round((textInfo.fontSize ?? 9) * SCALE)),
          textColor: textInfo.textColor ?? '#ffffff',
          fillColor: fill?.hex ?? '#18181b',
          fillOpacity: fill?.alpha ?? 90,
          strokeColor: stroke?.hex ?? '#ffffff',
          strokeWidth: strokeW !== null ? Math.round(strokeW * SCALE) : 3,
          strokeStyle: 'sketch',
          shadowEnabled: true,
        });
      } else if (local === 'Balloon') {
        const bubbles = Array.from(item.getElementsByTagName('*')).filter(
          (n) => n.localName === 'Bubble' || n.tagName.endsWith(':Bubble')
        );
        const target = bubbles[0] || item;
        const bFrame = parseRect(findDirectChild(target, 'frame'), SCALE) || frame;
        if (!bFrame) continue;

        const textInfo = extractTextFromElement(target);
        const fill =
          extractColorFromMap(target, 'fill_color') || extractColorFromMap(item, 'fill_color');
        const stroke =
          extractColorFromMap(target, 'stroke_color') ||
          extractColorFromMap(item, 'stroke_color');
        const strokeW =
          extractNumberFromMap(target, 'stroke_width') ??
          extractNumberFromMap(item, 'stroke_width');

        const kindRaw = item.outerHTML.slice(0, 600);
        const kind = mapBalloonKind(kindRaw);

        balloons.push({
          id: uid('balloon'),
          kind,
          x: bFrame.x,
          y: bFrame.y,
          width: bFrame.w,
          height: bFrame.h,
          tailX: bFrame.x + Math.round(bFrame.w * 0.2),
          tailY: bFrame.y + bFrame.h + 36,
          showTail: true,
          text: textInfo.mainText || 'Dialog',
          subText: textInfo.subText,
          subTextColor: textInfo.subTextColor,
          fontFamily: 'Comic Neue',
          fontSize: Math.max(12, Math.round((textInfo.fontSize ?? 9) * SCALE)),
          textColor: textInfo.textColor ?? '#111111',
          fillColor: fill?.hex ?? '#ffffff',
          fillOpacity: fill?.alpha ?? 100,
          strokeColor: stroke?.hex ?? '#111111',
          strokeWidth: strokeW !== null ? Math.round(strokeW * SCALE) : 3,
          strokeStyle: 'solid',
          shadowEnabled: true,
        });
      } else if (local === 'Lettering' && frame) {
        const textInfo = extractTextFromElement(item);
        const gradColors: string[] = [];
        const colorNodes = item.getElementsByTagName('*');
        for (let ci = 0; ci < colorNodes.length; ci++) {
          const cn = colorNodes[ci];
          if (cn.localName === 'PQColorStop' || cn.tagName.endsWith(':PQColorStop')) {
            const cEl = findDirectChild(cn, 'color')?.firstElementChild;
            if (cEl) {
              const r = parseFloat(cEl.getAttribute('pqa:r') || '1');
              const g = parseFloat(cEl.getAttribute('pqa:g') || '0.5');
              const b = parseFloat(cEl.getAttribute('pqa:b') || '0.8');
              if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
                gradColors.push(rgbToHex(r, g, b));
              }
            }
          }
        }
        const fillC1 =
          gradColors[0] ||
          extractColorFromMap(item, 'fill_color')?.hex ||
          textInfo.textColor ||
          '#f472b6';
        const fillC2 = gradColors[gradColors.length - 1] || fillC1;
        const stroke = extractColorFromMap(item, 'stroke_color');
        const strokeW = extractNumberFromMap(item, 'stroke_width');

        letterings.push({
          id: uid('sfx'),
          text: textInfo.mainText || 'SFX!',
          x: frame.x + frame.w / 2,
          y: frame.y + frame.h / 2,
          fontSize: Math.max(20, Math.round(frame.h * 0.85)),
          rotation: 0,
          skewX: -6,
          fontFamily: 'Bangers',
          fillType: gradColors.length >= 2 ? 'gradient' : 'color',
          fillColor: fillC1,
          gradientEnd: fillC2,
          strokeColor: stroke?.hex ?? '#ffffff',
          strokeWidth: strokeW !== null ? Math.max(1, Math.round(strokeW * SCALE * 2)) : 4,
          shadowColor: '#000000',
        });
      }
    }

    pages.push({
      id: uid('page'),
      name: `Halaman ${idx + 1}`,
      width: pageW,
      height: pageH,
      backgroundColor: '#18181b',
      panels,
      balloons,
      letterings,
    });
  });

  if (pages.length === 0) {
    throw new Error('Tidak ditemukan halaman di dalam file .comiclife ini.');
  }

  return {
    project: {
      title: file.name.replace(/\.comiclife$/i, ''),
      pages,
    },
    warnings,
  };
}
