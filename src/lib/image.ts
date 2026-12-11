/**
 * Client-side image compression before upload: scales down to `maxSize` on the long edge and re-encodes as WebP.
 * Falls back to the original file if the browser cannot decode or encode it.
 */
export async function compressImage(file: File, { maxSize = 1600, quality = 0.82 }: { maxSize?: number; quality?: number } = {}): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not an image');
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/**
 * Centre-crops to an exact size and re-encodes as WebP: used for store covers so every upload fits the page the same way.
 * Never upscales past the source: a small image is cropped to the right shape at its own resolution.
 */
export async function cropImage(file: File, { width, height, quality = 0.82 }: { width: number; height: number; quality?: number }): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not an image');
  const bitmap = await createImageBitmap(file);
  const target = width / height;
  const srcRatio = bitmap.width / bitmap.height;
  const sw = srcRatio > target ? Math.round(bitmap.height * target) : bitmap.width;
  const sh = srcRatio > target ? bitmap.height : Math.round(bitmap.width / target);
  const sx = Math.round((bitmap.width - sw) / 2);
  const sy = Math.round((bitmap.height - sh) / 2);
  const scale = Math.min(1, sw / width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
  if (!blob) throw new Error('Could not process that image');
  return blob;
}
