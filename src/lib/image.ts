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
