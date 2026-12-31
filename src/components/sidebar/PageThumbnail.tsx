import React, { useEffect, useRef } from 'react';
import { ComicPage } from '../../types/comic';
import { renderPageToCanvas } from '../../utils/renderPage';

export const PageThumbnail: React.FC<{ page: ComicPage }> = React.memo(({ page }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    // Debounce slightly so dragging elements on canvas stays 60fps
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const scale = 170 / Math.max(1, page.width);
      renderPageToCanvas(canvas, page, scale);
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [page]);

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        background: '#111318',
        borderRadius: 5,
        padding: 6,
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          maxWidth: '100%',
          maxHeight: 220,
          width: 'auto',
          height: 'auto',
          display: 'block',
          borderRadius: 3,
          boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
        }}
      />
    </div>
  );
});
