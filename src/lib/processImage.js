import heic2any from 'heic2any';

const HEIC_TYPES = ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'];

function isHeic(file) {
  const type = (file.type || '').toLowerCase();
  return HEIC_TYPES.some((t) => type.includes(t)) || /\.heic$/i.test(file.name);
}

/**
 * Load an image file to canvas. Converts HEIC to JPEG first.
 * @param {File} file - Image file (JPG, PNG, WebP, HEIC)
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function processImageFile(file) {
  let blob = file;

  if (isHeic(file)) {
    const result = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.9,
    });
    blob = Array.isArray(result) ? result[0] : result;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Failed to load image: ${file.name}`));
    };

    img.src = url;
  });
}
