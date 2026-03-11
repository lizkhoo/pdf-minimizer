import { applyGrayscale } from '../lib/grayscale.js';

function PreviewThumbnail({ canvas, index, showGrayscale }) {
  const ref = (el) => {
    if (!el || !canvas) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const maxH = 150;
    const scale = maxH / canvas.height;
    const w = Math.round(canvas.width * scale);
    const h = Math.round(canvas.height * scale);
    el.width = w;
    el.height = h;
    ctx.drawImage(canvas, 0, 0, w, h);
    if (showGrayscale) {
      applyGrayscale(ctx, w, h);
    }
  };

  return (
    <div className="preview-thumb">
      <canvas ref={ref} />
      <span className="preview-page-num">{index + 1}</span>
    </div>
  );
}

export function PagePreview({ pages, showGrayscale = true }) {
  if (!pages?.length) return null;

  return (
    <div className="page-preview">
      <h3>Preview ({pages.length} page{pages.length !== 1 ? 's' : ''})</h3>
      <div className="preview-grid">
        {pages.map((p, i) => (
          <PreviewThumbnail
            key={i}
            canvas={p.canvas}
            index={i}
            showGrayscale={showGrayscale}
          />
        ))}
      </div>
    </div>
  );
}
