import { BalloonKind, SpeechBalloon } from '../types/comic';

export interface BalloonCatalogItem {
  kind: BalloonKind;
  preset?: string;
  label: string;
  sample: Partial<SpeechBalloon>;
}

export const BALLOON_CATALOG: BalloonCatalogItem[] = [
  {
    kind: 'speech',
    label: 'Speech',
    sample: { text: 'Halo!', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true },
  },
  {
    kind: 'speech',
    preset: 'translucent',
    label: 'Translucent',
    sample: { text: 'Dialog...', fillColor: '#52525b', fillOpacity: 78, strokeColor: '#94a3b8', strokeWidth: 3, textColor: '#f472b6', showTail: true },
  },
  {
    kind: 'thought',
    preset: 'dark-thought',
    label: 'Thought',
    sample: { text: 'Hmm...', fillColor: '#334155', fillOpacity: 88, strokeColor: '#94a3b8', strokeWidth: 2, textColor: '#f8fafc', showTail: true, tailType: 'bubble' },
  },
  {
    kind: 'caption',
    preset: 'sketch-dark',
    label: 'Sketch Box',
    sample: { text: 'NARASI', fillColor: '#18181b', fillOpacity: 92, strokeColor: '#ffffff', strokeWidth: 3, strokeStyle: 'sketch', textColor: '#ffffff', showTail: false },
  },
  {
    kind: 'speech',
    preset: 'splatter-pink',
    label: 'Splatter',
    sample: { text: 'Ah!', fillColor: '#ffffff', fillOpacity: 88, strokeColor: '#f472b6', strokeWidth: 4, strokeStyle: 'splatter', textColor: '#db2777', showTail: false },
  },
  {
    kind: 'speech',
    preset: 'floating-text',
    label: 'Floating Text',
    sample: { text: 'Ah!', fillOpacity: 0, strokeWidth: 0, textColor: '#db2777', textStrokeColor: '#ffffff', textStrokeWidth: 4, fontSize: 28, showTail: false, shadowEnabled: false },
  },
  {
    kind: 'whisper',
    label: 'Whisper',
    sample: { text: 'Psst...', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, strokeStyle: 'dashed', showTail: true },
  },
  {
    kind: 'scream',
    label: 'Exclamation',
    sample: { text: 'AWAS!', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true },
  },
  {
    kind: 'exclamation2',
    label: 'Exclamation 2',
    sample: { text: 'TIDAK!', fillColor: '#71717a', strokeColor: '#18181b', strokeWidth: 3, textColor: '#f472b6', showTail: true },
  },
  {
    kind: 'rough',
    label: 'Rough',
    sample: { text: 'Grr..', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true },
  },
  {
    kind: 'robot',
    label: 'Robot',
    sample: { text: 'BEEP', fillColor: '#e2e8f0', strokeColor: '#0f172a', strokeWidth: 3, showTail: true, tailType: 'zigzag' },
  },
  {
    kind: 'tv',
    label: 'TV / Screen',
    sample: { text: 'LIVE', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true },
  },
  {
    kind: 'caption',
    preset: 'yellow-caption',
    label: 'Yellow Caption',
    sample: { text: 'SEMENTARA ITU...', fillColor: '#fde047', strokeColor: '#111111', strokeWidth: 3, textColor: '#111111', showTail: false },
  },
  {
    kind: 'speech',
    preset: 'bilingual',
    label: 'Bilingual Dialog',
    sample: { text: 'HALO!', subText: 'HELLO!', subFontSize: 9, subTextColor: '#64748b', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true },
  },
  {
    kind: 'caption',
    preset: 'char-intro',
    label: 'Char Intro Box',
    sample: { text: 'REI', subText: 'Karakter utama', subFontSize: 9, subTextColor: '#ffffff', subItalic: true, fillColor: '#18181b', strokeColor: '#ffffff', strokeWidth: 3, strokeStyle: 'sketch', textColor: '#f472b6', showTail: false },
  },
  {
    kind: 'speech',
    preset: 'vertical-pill',
    label: 'Vertical Pill',
    sample: { text: 'Capek...', fillColor: '#f1f5f9', strokeColor: '#334155', strokeWidth: 3, strokeStyle: 'sketch', showTail: false },
  },
  {
    kind: 'thought',
    preset: 'white-thought',
    label: 'White Cloud',
    sample: { text: 'Mungkin...', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true, tailType: 'bubble' },
  },
  {
    kind: 'buzz',
    label: 'Buzz / Radio',
    sample: { text: 'KZZT!', fillColor: '#fef08a', strokeColor: '#111111', strokeWidth: 3, showTail: true, tailType: 'zigzag' },
  },
  {
    kind: 'rough2',
    label: 'Panic / Rough 2',
    sample: { text: 'APA?!', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true },
  },
  {
    kind: 'square',
    label: 'Square Modern',
    sample: { text: 'Oke!', fillColor: '#ffffff', strokeColor: '#111111', strokeWidth: 3, showTail: true },
  },
];
