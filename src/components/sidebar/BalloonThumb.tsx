import React, { useEffect, useRef } from 'react';
import { BalloonCatalogItem } from '../../data/balloonCatalog';
import { SpeechBalloon } from '../../types/comic';
import { drawBalloonOnContext } from '../../utils/balloonGeometry';

export const BalloonThumb: React.FC<{ item: BalloonCatalogItem }> = React.memo(({ item }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const w = 112;
    const h = 68;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const sampleBalloon: SpeechBalloon = {
      id: 'preview',
      kind: item.kind,
      x: 16,
      y: 8,
      width: 80,
      height: 40,
      tailX: 34,
      tailY: 62,
      showTail: item.sample.showTail ?? true,
      text: item.sample.text ?? 'Hi!',
      subText: item.sample.subText,
      subFontSize: item.sample.subFontSize,
      subTextColor: item.sample.subTextColor,
      subItalic: item.sample.subItalic,
      fontFamily: 'Comic Neue',
      fontSize: item.sample.fontSize ?? 13,
      textColor: item.sample.textColor ?? '#111111',
      textStrokeColor: item.sample.textStrokeColor,
      textStrokeWidth: item.sample.textStrokeWidth,
      fillColor: item.sample.fillColor ?? '#ffffff',
      fillOpacity: item.sample.fillOpacity ?? 100,
      strokeColor: item.sample.strokeColor ?? '#111111',
      strokeWidth: item.sample.strokeWidth ?? 3,
      strokeStyle: item.sample.strokeStyle,
      tailType: item.sample.tailType,
      shadowEnabled: item.sample.shadowEnabled ?? true,
    };

    drawBalloonOnContext(ctx, sampleBalloon);
    ctx.restore();
  }, [item]);

  return (
    <canvas
      ref={ref}
      style={{ width: 112, height: 68, display: 'block', pointerEvents: 'none' }}
    />
  );
});
