const TARGET_MB = 2;

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SizeEstimator({ sizeBytes, isPreparing }) {
  if (sizeBytes == null && !isPreparing) return null;
  if (isPreparing) return <p className="size-estimate preparing">Preparing...</p>;

  const sizeMB = sizeBytes / (1024 * 1024);
  const underTarget = sizeMB < TARGET_MB;

  return (
    <p className={`size-estimate ${underTarget ? 'under' : 'over'}`}>
      Estimated size: <strong>{formatSize(sizeBytes)}</strong>
      {underTarget ? (
        <span className="badge ok">Under 2 MB</span>
      ) : (
        <span className="badge warn">Over 2 MB — lower quality</span>
      )}
    </p>
  );
}
