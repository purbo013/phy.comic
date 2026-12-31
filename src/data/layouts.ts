import { ComicPage, ComicPanel, LetteringSFX, SpeechBalloon } from '../types/comic';

export const PAGE_WIDTH = 1080;
export const PAGE_HEIGHT = 1920;

export interface CanvasSizePreset {
  id: string;
  label: string;
  w: number;
  h: number;
}

export const CANVAS_SIZE_PRESETS: CanvasSizePreset[] = [
  { id: '9-16', label: 'Portrait 9:16 (1080×1920)', w: 1080, h: 1920 },
  { id: 'a6-2x', label: 'A6 Portrait (792×1368)', w: 792, h: 1368 },
  { id: 'ig-4-5', label: 'IG Portrait 4:5 (1080×1350)', w: 1080, h: 1350 },
  { id: 'us-comic', label: 'US Comic (800×1120)', w: 800, h: 1120 },
  { id: 'a4', label: 'A4 Portrait (840×1188)', w: 840, h: 1188 },
  { id: 'manga-b5', label: 'Manga B5 (720×1020)', w: 720, h: 1020 },
  { id: 'square', label: 'Square 1:1 (1080×1080)', w: 1080, h: 1080 },
  { id: '16-9', label: 'Landscape 16:9 (1920×1080)', w: 1920, h: 1080 },
  { id: 'webtoon', label: 'Webtoon Tall (800×1600)', w: 800, h: 1600 },
];

export interface LayoutPreset {
  id: string;
  name: string;
  description: string;
  rects: Array<{ x: number; y: number; w: number; h: number; skewX?: number }>; // normalized 0..1 inside margin
}

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'classic-6',
    name: 'Classic 6-Panel',
    description: '2x3 grid komik klasik seimbang',
    rects: [
      { x: 0, y: 0, w: 0.49, h: 0.32 },
      { x: 0.51, y: 0, w: 0.49, h: 0.32 },
      { x: 0, y: 0.34, w: 0.49, h: 0.32 },
      { x: 0.51, y: 0.34, w: 0.49, h: 0.32 },
      { x: 0, y: 0.68, w: 0.49, h: 0.32 },
      { x: 0.51, y: 0.68, w: 0.49, h: 0.32 },
    ],
  },
  {
    id: 'hero-splash',
    name: 'Hero Splash + 3',
    description: '1 panel besar pembuka + 3 panel aksi',
    rects: [
      { x: 0, y: 0, w: 1, h: 0.56 },
      { x: 0, y: 0.58, w: 0.32, h: 0.42 },
      { x: 0.34, y: 0.58, w: 0.32, h: 0.42 },
      { x: 0.68, y: 0.58, w: 0.32, h: 0.42 },
    ],
  },
  {
    id: 'dynamic-5',
    name: 'Dynamic Action 5',
    description: 'Komposisi asimetris untuk adegan cepat',
    rects: [
      { x: 0, y: 0, w: 0.62, h: 0.34 },
      { x: 0.64, y: 0, w: 0.36, h: 0.34 },
      { x: 0, y: 0.36, w: 0.38, h: 0.32 },
      { x: 0.4, y: 0.36, w: 0.6, h: 0.32 },
      { x: 0, y: 0.7, w: 1, h: 0.3 },
    ],
  },
  {
    id: 'manga-4',
    name: '4-Koma Vertical',
    description: '4 panel horizontal bertumpuk',
    rects: [
      { x: 0.08, y: 0, w: 0.84, h: 0.235 },
      { x: 0.08, y: 0.255, w: 0.84, h: 0.235 },
      { x: 0.08, y: 0.51, w: 0.84, h: 0.235 },
      { x: 0.08, y: 0.765, w: 0.84, h: 0.235 },
    ],
  },
  {
    id: 'focus-center',
    name: 'Centerpiece 5',
    description: 'Panel fokus di tengah + 4 sudut',
    rects: [
      { x: 0, y: 0, w: 0.49, h: 0.3 },
      { x: 0.51, y: 0, w: 0.49, h: 0.3 },
      { x: 0.1, y: 0.32, w: 0.8, h: 0.36 },
      { x: 0, y: 0.7, w: 0.49, h: 0.3 },
      { x: 0.51, y: 0.7, w: 0.49, h: 0.3 },
    ],
  },
  {
    id: 'full-bleed',
    name: 'Full Page Cover',
    description: '1 panel penuh untuk sampul komik',
    rects: [{ x: 0, y: 0, w: 1, h: 1 }],
  },
  {
    id: 'action-slant',
    name: 'Action Slant',
    description: 'Panel miring dinamis ala komik aksi',
    rects: [
      { x: 0.02, y: 0, w: 0.96, h: 0.31, skewX: -4 },
      { x: 0.04, y: 0.34, w: 0.44, h: 0.32, skewX: -6 },
      { x: 0.52, y: 0.34, w: 0.44, h: 0.32, skewX: -6 },
      { x: 0.02, y: 0.69, w: 0.96, h: 0.31, skewX: -4 },
    ],
  },
  {
    id: 'empty-free',
    name: 'Kanvas Bebas',
    description: 'Tanpa panel — bebas taruh balon, teks & SFX',
    rects: [],
  },
  {
    id: 'cinematic-3',
    name: 'Cinematic 3-Strip',
    description: '3 panel lebar sinematik ideal untuk 9:16',
    rects: [
      { x: 0, y: 0, w: 1, h: 0.315 },
      { x: 0, y: 0.34, w: 1, h: 0.32 },
      { x: 0, y: 0.685, w: 1, h: 0.315 },
    ],
  },
  {
    id: 'webtoon-drama-4',
    name: 'Webtoon Drama 4',
    description: '1 pembuka + 2 reaksi tengah + 1 klimaks bawah',
    rects: [
      { x: 0, y: 0, w: 1, h: 0.34 },
      { x: 0, y: 0.36, w: 0.485, h: 0.28 },
      { x: 0.515, y: 0.36, w: 0.485, h: 0.28 },
      { x: 0, y: 0.66, w: 1, h: 0.34 },
    ],
  },
  {
    id: 'diagonal-duel',
    name: 'Diagonal Duel 4',
    description: 'Panel miring berlawanan untuk adegan duel',
    rects: [
      { x: 0.03, y: 0, w: 0.94, h: 0.24, skewX: -6 },
      { x: 0.04, y: 0.265, w: 0.44, h: 0.44, skewX: 5 },
      { x: 0.52, y: 0.265, w: 0.44, h: 0.44, skewX: -5 },
      { x: 0.03, y: 0.73, w: 0.94, h: 0.27, skewX: 6 },
    ],
  },
  {
    id: 'inset-closeup',
    name: 'Full + 2 Inset',
    description: '1 latar penuh + 2 panel close-up mengambang',
    rects: [
      { x: 0, y: 0, w: 1, h: 1 },
      { x: 0.05, y: 0.05, w: 0.4, h: 0.24 },
      { x: 0.55, y: 0.71, w: 0.4, h: 0.24 },
    ],
  },
  {
    id: 'grid-9',
    name: 'Classic 9-Grid',
    description: '3×3 grid novel grafis simetris',
    rects: [
      { x: 0, y: 0, w: 0.32, h: 0.32 },
      { x: 0.34, y: 0, w: 0.32, h: 0.32 },
      { x: 0.68, y: 0, w: 0.32, h: 0.32 },
      { x: 0, y: 0.34, w: 0.32, h: 0.32 },
      { x: 0.34, y: 0.34, w: 0.32, h: 0.32 },
      { x: 0.68, y: 0.34, w: 0.32, h: 0.32 },
      { x: 0, y: 0.68, w: 0.32, h: 0.32 },
      { x: 0.34, y: 0.68, w: 0.32, h: 0.32 },
      { x: 0.68, y: 0.68, w: 0.32, h: 0.32 },
    ],
  },
  {
    id: 'double-splash',
    name: 'Double Splash 2',
    description: '2 panel besar atas-bawah dramatis',
    rects: [
      { x: 0, y: 0, w: 1, h: 0.485 },
      { x: 0, y: 0.515, w: 1, h: 0.485 },
    ],
  },
  {
    id: 'triptych-vert',
    name: 'Triptych 3 Kolom',
    description: '3 kolom vertikal penuh untuk 3 karakter',
    rects: [
      { x: 0, y: 0, w: 0.315, h: 1 },
      { x: 0.342, y: 0, w: 0.315, h: 1 },
      { x: 0.685, y: 0, w: 0.315, h: 1 },
    ],
  },
  {
    id: 'escalation-6',
    name: 'Escalation 6',
    description: '3 panel kecil atas + 2 sedang + 1 klimaks besar',
    rects: [
      { x: 0, y: 0, w: 0.32, h: 0.22 },
      { x: 0.34, y: 0, w: 0.32, h: 0.22 },
      { x: 0.68, y: 0, w: 0.32, h: 0.22 },
      { x: 0, y: 0.24, w: 0.485, h: 0.28 },
      { x: 0.515, y: 0.24, w: 0.485, h: 0.28 },
      { x: 0, y: 0.54, w: 1, h: 0.46 },
    ],
  },
];

export const uid = (prefix = 'id') =>
  `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

export function buildPanelsFromPreset(
  preset: LayoutPreset,
  pageW = PAGE_WIDTH,
  pageH = PAGE_HEIGHT,
  margin = 36
): ComicPanel[] {
  const innerW = pageW - margin * 2;
  const innerH = pageH - margin * 2;
  return preset.rects.map((r) => ({
    id: uid('panel'),
    x: Math.round(margin + r.x * innerW),
    y: Math.round(margin + r.y * innerH),
    width: Math.round(r.w * innerW),
    height: Math.round(r.h * innerH),
    skewX: r.skewX ?? 0,
    borderColor: '#111111',
    borderWidth: 5,
    cornerRadius: 4,
    backgroundColor: '#e9edf5',
    filter: {
      preset: 'none',
      intensity: 75,
      brightness: 0,
      contrast: 0,
    },
  }));
}

export function createStarterPage(): ComicPage {
  const panels = buildPanelsFromPreset(LAYOUT_PRESETS[2]);
  const balloons: SpeechBalloon[] = [
    {
      id: uid('balloon'),
      kind: 'caption',
      x: 54,
      y: 52,
      width: 240,
      height: 68,
      tailX: 160,
      tailY: 160,
      showTail: false,
      text: 'MALAM ITU DI KOTA...',
      fontFamily: 'Bangers',
      fontSize: 22,
      textColor: '#111111',
      fillColor: '#fde047',
      strokeColor: '#111111',
      strokeWidth: 4,
    },
    {
      id: uid('balloon'),
      kind: 'speech',
      x: 515,
      y: 62,
      width: 220,
      height: 112,
      tailX: 590,
      tailY: 225,
      showTail: true,
      text: 'Seret foto ke panel mana saja untuk mulai!',
      fontFamily: 'Comic Neue',
      fontSize: 18,
      textColor: '#111111',
      fillColor: '#ffffff',
      strokeColor: '#111111',
      strokeWidth: 4,
    },
  ];

  const letterings: LetteringSFX[] = [
    {
      id: uid('sfx'),
      text: 'KRAAAK!',
      x: 340,
      y: 485,
      fontSize: 64,
      rotation: -12,
      skewX: -12,
      fontFamily: 'Bangers',
      fillColor: '#facc15',
      gradientEnd: '#ef4444',
      strokeColor: '#111111',
      strokeWidth: 8,
      shadowColor: '#000000',
    },
  ];

  return {
    id: uid('page'),
    name: 'Halaman 1',
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    backgroundColor: '#ffffff',
    panels,
    balloons,
    letterings,
  };
}

export function createBlankPage(index: number, preset = LAYOUT_PRESETS[0]): ComicPage {
  return {
    id: uid('page'),
    name: `Halaman ${index}`,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    backgroundColor: '#ffffff',
    panels: buildPanelsFromPreset(preset),
    balloons: [],
    letterings: [],
  };
}
