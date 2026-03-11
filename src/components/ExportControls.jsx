export function ExportControls({
  onPrepare,
  onDownload,
  canPrepare,
  canDownload,
  isPreparing,
  quality,
  scale,
  onQualityChange,
  onScaleChange,
}) {
  return (
    <div className="export-controls">
      <div className="sliders">
        <label>
          <span>Quality</span>
          <input
            type="range"
            min="0.3"
            max="0.9"
            step="0.05"
            value={quality}
            onChange={(e) => onQualityChange(Number(e.target.value))}
          />
          <span className="slider-value">{(quality * 100).toFixed(0)}%</span>
        </label>
        <label>
          <span>Resolution</span>
          <input
            type="range"
            min="0.5"
            max="1"
            step="0.05"
            value={scale}
            onChange={(e) => onScaleChange(Number(e.target.value))}
          />
          <span className="slider-value">{(scale * 100).toFixed(0)}%</span>
        </label>
      </div>
      <div className="buttons">
        <button
          type="button"
          onClick={onPrepare}
          disabled={!canPrepare || isPreparing}
        >
          {isPreparing ? 'Preparing...' : 'Prepare PDF'}
        </button>
        <button
          type="button"
          onClick={onDownload}
          disabled={!canDownload}
          className="primary"
        >
          Download
        </button>
      </div>
    </div>
  );
}
