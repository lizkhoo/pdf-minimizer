import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Configure worker for pdf.js (Vite resolves ?url to the built worker)
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
}

const TEXT_THRESHOLD = 50; // Min chars to consider "machine-readable"

/**
 * Check if PDF has meaningful text (machine-readable).
 * @param {import('pdfjs-dist').PDFDocumentProxy} pdfDoc
 * @returns {Promise<boolean>}
 */
async function hasTextContent(pdfDoc) {
  const pagesToCheck = Math.min(2, pdfDoc.numPages);
  let totalChars = 0;

  for (let i = 1; i <= pagesToCheck; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const text = textContent.items.map((item) => item.str || '').join('');
    totalChars += text.replace(/\s/g, '').length;
  }

  return totalChars >= TEXT_THRESHOLD;
}

/**
 * Render PDF pages to canvases (raster pipeline for image-only PDFs).
 * @param {ArrayBuffer} arrayBuffer
 * @param {number} scale - Render scale (e.g. 2 for 144 DPI)
 * @returns {Promise<{ canvases: HTMLCanvasElement[], isTextPdf: false }>}
 */
async function renderPdfToCanvases(arrayBuffer, scale = 2) {
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const canvases = [];

  for (let i = 1; i <= pdfDoc.numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({
      canvasContext: ctx,
      viewport,
    }).promise;
    canvases.push(canvas);
  }

  return { canvases, isTextPdf: false };
}

/**
 * Process PDF: detect text vs image, return appropriate result.
 * @param {ArrayBuffer} arrayBuffer - Raw PDF bytes
 * @returns {Promise<{ canvases?: HTMLCanvasElement[], isTextPdf: boolean, pdfBytes?: Uint8Array }>}
 */
export async function processPdf(arrayBuffer) {
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;

  const isTextPdf = await hasTextContent(pdfDoc);

  if (isTextPdf) {
    // Text PDF: return raw bytes for pdf-lib copyPages (handled in buildPdf)
    const pdfBytes = new Uint8Array(arrayBuffer);
    return { isTextPdf: true, pdfBytes };
  }

  // Image PDF: render to canvases
  return renderPdfToCanvases(arrayBuffer);
}

/**
 * Render PDF pages to canvases for preview only (always raster).
 * @param {ArrayBuffer} arrayBuffer
 * @param {number} previewHeight - Target height for thumbnails
 * @returns {Promise<HTMLCanvasElement[]>}
 */
export async function getPdfPreviewCanvases(arrayBuffer, previewHeight = 150) {
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const canvases = [];

  for (let i = 1; i <= pdfDoc.numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const previewScale = previewHeight / viewport.height;
    const scaledViewport = page.getViewport({ scale: previewScale });
    const canvas = document.createElement('canvas');
    canvas.width = scaledViewport.width;
    canvas.height = scaledViewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({
      canvasContext: ctx,
      viewport: scaledViewport,
    }).promise;
    canvases.push(canvas);
  }

  return canvases;
}
