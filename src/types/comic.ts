export type FilterPreset =
  | 'none'
  | 'comic'
  | 'halftone'
  | 'posterize'
  | 'mono'
  | 'vintage';

export interface PanelFilter {
  preset: FilterPreset;
  intensity: number; // 0 to 100
  brightness: number; // -50 to 50
  contrast: number; // -50 to 50
}

export interface PanelImage {
  src: string;
  offsetX: number; // px relative to panel center
  offsetY: number;
  scale: number; // 1 = cover-fit baseline
  rotation: number; // degrees
}

export type FillType = 'none' | 'color' | 'gradient';
export type BalloonStrokeStyle =
  | 'solid'
  | 'dashed'
  | 'dotted'
  | 'chalk'
  | 'charcoal'
  | 'brush-heavy'
  | 'sketch'
  | 'dry-brush'
  | 'splatter'
  | 'broken-ink'
  | 'marker';
export type LineJoinStyle = 'round' | 'miter' | 'bevel';
export type TextAlignStyle = 'left' | 'center' | 'right';
export type PageTexture = 'none' | 'halftone' | 'paper' | 'speedlines';

export interface ShadowStyle {
  enabled: boolean;
  color: string;
  offsetX: number;
  offsetY: number;
  blur: number;
  opacity: number; // 0..100
}

export type PanelShape =
  | 'rect'
  | 'circle'
  | 'trapezoid'
  | 'parallelogram'
  | 'hexagon'
  | 'diamond'
  | 'star'
  | 'heart'
  | 'polygon';

export type AnimationPreset =
  | 'none'
  | 'pop'
  | 'fade'
  | 'slide-up'
  | 'slide-left'
  | 'shake'
  | 'float'
  | 'pulse'
  | 'impact'
  | 'ken-burns-in'
  | 'ken-burns-out'
  | 'typewriter';

export interface ElementAnimation {
  preset: AnimationPreset;
  delay: number; // seconds before starting
  duration: number; // seconds
  intensity?: number; // 10..100
  loop?: boolean;
}

export interface ComicPanel {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  shape?: PanelShape;
  points?: Point2D[]; // normalized 0..1 vertices relative to (x,y,width,height) for freeform polygon
  rotation?: number; // degrees
  skewX?: number; // degrees for dynamic angled comic panels
  opacity?: number; // 0..100 overall element opacity
  borderColor: string;
  borderWidth: number;
  borderStyle?: BalloonStrokeStyle;
  outerStrokeColor?: string;
  outerStrokeWidth?: number;
  cornerRadius: number;
  backgroundColor: string;
  fillType?: FillType;
  fillGradientEnd?: string;
  fillGradientAngle?: number;
  fillOpacity?: number;
  shadow?: ShadowStyle;
  image?: PanelImage;
  filter: PanelFilter;
  animation?: ElementAnimation;
}

export type BalloonKind =
  | 'speech'
  | 'thought'
  | 'scream'
  | 'exclamation2'
  | 'whisper'
  | 'rough'
  | 'rough2'
  | 'robot'
  | 'square'
  | 'buzz'
  | 'tv'
  | 'caption';

export type BalloonTailType = 'curved' | 'straight' | 'zigzag' | 'bubble';
export type BalloonTailWidth = 'thin' | 'medium' | 'wide';

export interface BalloonTail {
  id: string;
  x: number;
  y: number;
  curve: number; // -60..60
}

export interface SpeechBalloon {
  id: string;
  kind: BalloonKind;
  variety?: number; // 0..100 organic shape seed / variation
  roundness?: number; // 0..100 kelengkungan sudut/badan balon (kotak -> superellipse -> oval penuh)
  bumpDensity?: number; // 4..48 density of cloud lobes / spikes / rough waves / brush wobbles
  bumpDepth?: number; // 10..100 depth / intensity of lobes, spikes, or waves
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number; // degrees
  opacity?: number; // 0..100 transparansi semua (balon + font)
  balloonOpacity?: number; // 0..100 transparansi background & garis balon saja (font tetap)
  textOpacity?: number; // 0..100 transparansi font saja
  tailX: number;
  tailY: number;
  tailCurve?: number; // -60..60 curvature bend of the tail
  tailType?: BalloonTailType;
  tailWidth?: BalloonTailWidth;
  extraTails?: BalloonTail[]; // Comic Life "Add Tail" multi-tail support
  showTail: boolean;
  // Text
  text: string;
  subText?: string;
  subFontSize?: number;
  subTextColor?: string;
  subItalic?: boolean;
  fontFamily: string;
  fontSize: number;
  fontBold?: boolean;
  fontItalic?: boolean;
  uppercase?: boolean;
  textAlign?: TextAlignStyle;
  lineHeight?: number; // e.g. 1.18
  letterSpacing?: number; // px
  textFillType?: 'color' | 'gradient';
  textColor: string;
  textGradientEnd?: string;
  textGradientAngle?: number;
  textStrokeColor?: string;
  textStrokeWidth?: number;
  // Fill
  fillType?: FillType;
  fillColor: string;
  fillGradientEnd?: string;
  fillGradientAngle?: number;
  fillOpacity?: number; // 0..100
  // Stroke
  strokeEnabled?: boolean;
  strokeColor: string;
  strokeWidth: number;
  strokeStyle?: BalloonStrokeStyle;
  lineJoin?: LineJoinStyle;
  outlines?: 1 | 2;
  outerStrokeColor?: string;
  // Shadow
  shadowEnabled?: boolean;
  shadow?: ShadowStyle;
  animation?: ElementAnimation;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface WarpQuad {
  tl: Point2D;
  tr: Point2D;
  br: Point2D;
  bl: Point2D;
}

export interface LetteringSFX {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  rotation: number;
  skewX: number;
  opacity?: number; // 0..100
  fontFamily: string;
  fontItalic?: boolean;
  letterSpacing?: number;
  fillType?: FillType;
  fillColor: string;
  gradientEnd: string;
  fillGradientAngle?: number;
  strokeColor: string;
  strokeWidth: number;
  outlines?: 1 | 2;
  outerStrokeColor?: string;
  shadowColor: string;
  shadow?: ShadowStyle;
  warp?: WarpQuad; // 4-corner envelope warp offsets in local SFX coords
  animation?: ElementAnimation;
}

export interface ComicPage {
  id: string;
  name: string;
  width: number;
  height: number;
  durationSec?: number; // total motion-comic playback/export duration in seconds
  backgroundColor: string;
  backgroundType?: 'color' | 'gradient';
  backgroundGradientEnd?: string;
  texture?: PageTexture;
  panels: ComicPanel[];
  balloons: SpeechBalloon[];
  letterings: LetteringSFX[];
}

export interface ComicProject {
  title: string;
  pages: ComicPage[];
}

export type SelectionTarget =
  | { type: 'panel'; id: string }
  | { type: 'balloon'; id: string }
  | { type: 'lettering'; id: string }
  | null;
