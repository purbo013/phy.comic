import { BalloonKind, SpeechBalloon } from '../types/comic';
import { uid } from './layouts';

export function createBalloonFromPreset(
  kind: BalloonKind,
  stylePreset?: string
): SpeechBalloon {
  const id = uid('balloon');
  const isCaption = kind === 'caption';

  const base: SpeechBalloon = {
    id,
    kind,
    x: 240,
    y: 240,
    width: isCaption ? 280 : 220,
    height: isCaption ? 76 : 112,
    tailX: 310,
    tailY: 400,
    showTail: !isCaption,
    text: isCaption ? 'NARASI ADEGAN...' : 'Dialog baru...',
    fontFamily: isCaption ? 'Bangers' : 'Comic Neue',
    fontSize: isCaption ? 20 : 18,
    textColor: '#111111',
    textStrokeColor: '#ffffff',
    textStrokeWidth: 0,
    fillColor: isCaption ? '#fde047' : '#ffffff',
    fillOpacity: 100,
    strokeColor: '#111111',
    strokeWidth: 4,
    strokeStyle: kind === 'whisper' ? 'dashed' : 'solid',
    shadowEnabled: true,
  };

  if (stylePreset === 'translucent') {
    base.fillColor = '#52525b';
    base.fillOpacity = 75;
    base.strokeColor = '#3f3f46';
    base.textColor = '#f472b6';
    base.text = 'SORRY, WE HAVE TO GO...';
  } else if (stylePreset === 'dark-thought') {
    base.fillColor = '#334155';
    base.fillOpacity = 85;
    base.strokeColor = '#94a3b8';
    base.strokeWidth = 2;
    base.textColor = '#f8fafc';
    base.width = 270;
    base.height = 120;
    base.text = 'Pikiran dalam hati...';
  } else if (stylePreset === 'sketch-dark') {
    base.fillColor = '#18181b';
    base.fillOpacity = 90;
    base.strokeColor = '#ffffff';
    base.strokeWidth = 3;
    base.strokeStyle = 'sketch';
    base.textColor = '#ffffff';
    base.fontFamily = 'Comic Neue';
    base.text = 'NARASI DENGAN GARIS KUAS...';
  } else if (stylePreset === 'splatter-pink') {
    base.fillColor = '#ffffff';
    base.fillOpacity = 90;
    base.strokeColor = '#f472b6';
    base.strokeWidth = 4;
    base.strokeStyle = 'splatter';
    base.textColor = '#db2777';
    base.showTail = false;
    base.width = 140;
    base.height = 84;
    base.text = 'Ah!';
  } else if (stylePreset === 'floating-text') {
    base.fillOpacity = 0;
    base.strokeWidth = 0;
    base.showTail = false;
    base.shadowEnabled = false;
    base.textColor = '#db2777';
    base.textStrokeColor = '#ffffff';
    base.textStrokeWidth = 4;
    base.fontSize = 36;
    base.text = 'Ah!';
  } else if (stylePreset === 'yellow-caption') {
    base.fillColor = '#fde047';
    base.strokeColor = '#111111';
    base.textColor = '#111111';
    base.fontFamily = 'Bangers';
    base.text = 'SEMENTARA ITU...';
  } else if (stylePreset === 'bilingual') {
    base.width = 270;
    base.height = 122;
    base.text = 'ITU BUKAN SUARA PERUTKU!';
    base.subText = "IT'S NOT MY STOMACH SOUND!";
    base.subFontSize = 12;
    base.subTextColor = '#64748b';
    base.subItalic = true;
  } else if (stylePreset === 'char-intro') {
    base.fillColor = '#18181b';
    base.fillOpacity = 92;
    base.strokeColor = '#ffffff';
    base.strokeWidth = 3;
    base.strokeStyle = 'sketch';
    base.textColor = '#f472b6';
    base.fontFamily = 'Permanent Marker';
    base.fontSize = 26;
    base.width = 290;
    base.height = 96;
    base.text = 'REI';
    base.subText = 'KARAKTER UTAMA CERITA INI';
    base.subFontSize = 13;
    base.subTextColor = '#ffffff';
    base.subItalic = true;
  } else if (stylePreset === 'vertical-pill') {
    base.width = 128;
    base.height = 230;
    base.showTail = false;
    base.fillColor = '#f1f5f9';
    base.strokeColor = '#334155';
    base.strokeStyle = 'sketch';
    base.text = 'Udahlah, aku capek mau tidur dulu.';
  } else if (stylePreset === 'white-thought') {
    base.fillColor = '#ffffff';
    base.strokeColor = '#111111';
    base.width = 250;
    base.height = 120;
    base.text = 'Mungkin sebaiknya aku pergi...';
  }

  return base;
}
