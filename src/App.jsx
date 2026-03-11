import { useState, useCallback } from 'react';
import { DropZone } from './components/DropZone.jsx';
import { PagePreview } from './components/PagePreview.jsx';
import { SizeEstimator } from './components/SizeEstimator.jsx';
import { ExportControls } from './components/ExportControls.jsx';
import { processImageFile } from './lib/processImage.js';
import { processPdf, getPdfPreviewCanvases } from './lib/processPdf.js';
import { buildPdfFromItems } from './lib/buildPdf.js';

export default function App() {
  const [previewPages, setPreviewPages] = useState([]);
  const [buildItems, setBuildItems] = useState([]);
  const [preparedBlob, setPreparedBlob] = useState(null);
  const [preparedSize, setPreparedSize] = useState(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [quality, setQuality] = useState(0.7);
  const [scale, setScale] = useState(1);
  const [error, setError] = useState(null);

  const processFiles = useCallback(async (files) => {
    setError(null);
    setPreparedBlob(null);
    setPreparedSize(null);
    const pages = [];
    const items = [];

    for (const file of files) {
      try {
        const isPdf = file.type === 'application/pdf';
        if (isPdf) {
          const buf = await file.arrayBuffer();
          const result = await processPdf(buf);
          if (result.isTextPdf) {
            const previewCanvases = await getPdfPreviewCanvases(buf);
            pages.push(...previewCanvases.map((c) => ({ canvas: c })));
            items.push({ type: 'text-pdf', pdfBytes: result.pdfBytes });
          } else {
            pages.push(...result.canvases.map((c) => ({ canvas: c })));
            result.canvases.forEach((c) => items.push({ type: 'canvas', canvas: c }));
          }
        } else {
          const canvas = await processImageFile(file);
          pages.push({ canvas });
          items.push({ type: 'canvas', canvas });
        }
      } catch (err) {
        setError(err.message || 'Failed to process file');
        return;
      }
    }

    setPreviewPages(pages);
    setBuildItems(items);
  }, []);

  const handlePrepare = useCallback(async () => {
    if (!buildItems.length) return;
    setIsPreparing(true);
    setError(null);
    try {
      const { blob, size } = await buildPdfFromItems(buildItems, { quality, scale });
      setPreparedBlob(blob);
      setPreparedSize(size);
    } catch (err) {
      setError(err.message || 'Failed to prepare PDF');
    } finally {
      setIsPreparing(false);
    }
  }, [buildItems, quality, scale]);

  const handleDownload = useCallback(() => {
    if (!preparedBlob) return;
    const url = URL.createObjectURL(preparedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'minimized.pdf';
    a.click();
    URL.revokeObjectURL(url);
  }, [preparedBlob]);

  return (
    <div className="app">
      <header>
        <h1>PDF Minimizer</h1>
        <p>Convert images and PDFs to clean, minimized PDFs under 2MB</p>
      </header>

      <DropZone onFiles={processFiles} disabled={isPreparing} />

      {error && <p className="error">{error}</p>}

      <PagePreview pages={previewPages} showGrayscale={true} />

      {previewPages.length > 0 && (
        <>
          <ExportControls
            onPrepare={handlePrepare}
            onDownload={handleDownload}
            canPrepare={buildItems.length > 0}
            canDownload={!!preparedBlob}
            isPreparing={isPreparing}
            quality={quality}
            scale={scale}
            onQualityChange={setQuality}
            onScaleChange={setScale}
          />
          <SizeEstimator sizeBytes={preparedSize} isPreparing={isPreparing} />
        </>
      )}

      <footer>
        <p>100% client-side — files never leave your device</p>
      </footer>
    </div>
  );
}
