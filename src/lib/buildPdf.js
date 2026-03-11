import { PDFDocument } from 'pdf-lib';
import { applyGrayscale } from './grayscale.js';

/**
 * Build PDF from raster canvases (B&W, JPEG-embedded).
 * @param {HTMLCanvasElement[]} canvases
 * @param {object} options
 * @param {number} options.quality - JPEG quality 0.3-0.9
 * @param {number} options.scale - Resolution scale 0.5-1.0
 * @returns {Promise<{ bytes: Uint8Array, blob: Blob, size: number }>}
 */
export async function buildPdfFromCanvases(canvases, { quality = 0.7, scale = 1 } = {}) {
  const doc = await PDFDocument.create();

  for (const canvas of canvases) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');

    // Apply grayscale
    applyGrayscale(ctx, w, h);

    // Scale down if needed
    let outputCanvas = canvas;
    if (scale < 1) {
      const sw = Math.round(w * scale);
      const sh = Math.round(h * scale);
      const scaled = document.createElement('canvas');
      scaled.width = sw;
      scaled.height = sh;
      const sctx = scaled.getContext('2d');
      sctx.drawImage(canvas, 0, 0, w, h, 0, 0, sw, sh);
      outputCanvas = scaled;
    }

    const dataUrl = outputCanvas.toDataURL('image/jpeg', quality);
    const jpegBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
    const pdfImage = await doc.embedJpg(jpegBytes);
    const dims = pdfImage.scale(1);

    const page = doc.addPage([dims.width, dims.height]);
    page.drawImage(pdfImage, { x: 0, y: 0, width: dims.width, height: dims.height });
  }

  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  return { bytes, blob, size: blob.size };
}

/**
 * Build PDF from mixed items (canvases + optional text PDF).
 * @param {Array<{ type: 'canvas', canvas: HTMLCanvasElement } | { type: 'text-pdf', pdfBytes: Uint8Array }>} items
 * @param {object} options - quality, scale for raster pages
 * @returns {Promise<{ bytes: Uint8Array, blob: Blob, size: number }>}
 */
export async function buildPdfFromItems(items, options = {}) {
  const doc = await PDFDocument.create();

  for (const item of items) {
    if (item.type === 'text-pdf') {
      const sourceDoc = await PDFDocument.load(item.pdfBytes);
      const pageCount = sourceDoc.getPageCount();
      const copiedPages = await doc.copyPages(sourceDoc, Array.from({ length: pageCount }, (_, i) => i));
      copiedPages.forEach((p) => doc.addPage(p));
    } else {
      const { canvas } = item;
      const w = canvas.width;
      const h = canvas.height;
      const work = document.createElement('canvas');
      work.width = w;
      work.height = h;
      const ctx = work.getContext('2d');
      ctx.drawImage(canvas, 0, 0);
      applyGrayscale(ctx, w, h);
      const { quality = 0.7, scale = 1 } = options;
      let outputCanvas = work;
      if (scale < 1) {
        const sw = Math.round(w * scale);
        const sh = Math.round(h * scale);
        const scaled = document.createElement('canvas');
        scaled.width = sw;
        scaled.height = sh;
        const sctx = scaled.getContext('2d');
        sctx.drawImage(work, 0, 0, w, h, 0, 0, sw, sh);
        outputCanvas = scaled;
      }
      const dataUrl = outputCanvas.toDataURL('image/jpeg', quality);
      const jpegBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
      const pdfImage = await doc.embedJpg(jpegBytes);
      const dims = pdfImage.scale(1);
      const page = doc.addPage([dims.width, dims.height]);
      page.drawImage(pdfImage, { x: 0, y: 0, width: dims.width, height: dims.height });
    }
  }

  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  return { bytes, blob, size: blob.size };
}

/**
 * Build PDF from text PDF using copyPages (preserves text).
 * @param {Uint8Array} pdfBytes - Raw source PDF bytes
 * @returns {Promise<{ bytes: Uint8Array, blob: Blob, size: number }>}
 */
export async function buildPdfFromTextPdf(pdfBytes) {
  const sourceDoc = await PDFDocument.load(pdfBytes);
  const targetDoc = await PDFDocument.create();
  const pageCount = sourceDoc.getPageCount();

  const copiedPages = await targetDoc.copyPages(sourceDoc, Array.from({ length: pageCount }, (_, i) => i));
  copiedPages.forEach((page) => targetDoc.addPage(page));

  const bytes = await targetDoc.save({ useObjectStreams: true });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  return { bytes, blob, size: blob.size };
}
