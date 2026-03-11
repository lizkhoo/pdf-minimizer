import { useCallback } from 'react';

const ACCEPT = {
  'image/*': [],
  'application/pdf': ['.pdf'],
  'image/heic': ['.heic', '.heif'],
};

export function DropZone({ onFiles, disabled }) {
  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.currentTarget.classList.remove('drag-over');
      if (disabled) return;
      const files = Array.from(e.dataTransfer.files).filter((f) => {
        const t = (f.type || '').toLowerCase();
        return (
          t.startsWith('image/') ||
          t === 'application/pdf' ||
          /\.heic$/i.test(f.name) ||
          /\.heif$/i.test(f.name)
        );
      });
      if (files.length) onFiles(files);
    },
    [onFiles, disabled]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add('drag-over');
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
  }, []);

  const handleChange = useCallback(
    (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length) onFiles(files);
      e.target.value = '';
    },
    [onFiles]
  );

  return (
    <div
      className={`drop-zone ${disabled ? 'disabled' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <input
        type="file"
        accept="image/*,application/pdf,.heic,.heif"
        multiple
        onChange={handleChange}
        disabled={disabled}
        aria-label="Upload files"
      />
      <p className="drop-zone-text">Drag and drop images or PDFs here</p>
      <p className="drop-zone-hint">JPG, PNG, WebP, HEIC, PDF</p>
    </div>
  );
}
