/**
 * The user's photos shown in the lion panel's slideshow.
 *
 * Up to 3 photos. They're shrunk (longest side ≤ 1200px, JPEG) before saving so they
 * fit in localStorage, which is shared by the web app and the extension.
 *
 * Saved shape (localStorage "githealth:photos"): [{ id, src }] where src is a data URL.
 */
import { PHOTOS_STORAGE_KEY } from '../constants.js';

/** At most this many photos (after the lion) can be saved. */
export const MAX_PHOTOS = 3;

const MAX_SIDE = 1200;
const JPEG_QUALITY = 0.82;

/** Files bigger than this are refused before decoding (protects memory). */
export const MAX_PHOTO_FILE_BYTES = 25 * 1024 * 1024;
/** Images with more pixels than this are refused (about 50 megapixels). */
const MAX_PIXELS = 50_000_000;

/** Only our own re-encoded JPEGs are ever shown, whatever ends up in storage. */
const SAVED_PHOTO_PREFIX = 'data:image/jpeg;base64,';

export function loadPhotos() {
  try {
    const list = JSON.parse(localStorage.getItem(PHOTOS_STORAGE_KEY) ?? '[]');
    return Array.isArray(list)
      ? list
          .filter(
            (photo) =>
              typeof photo?.id === 'string' &&
              typeof photo.src === 'string' &&
              photo.src.startsWith(SAVED_PHOTO_PREFIX),
          )
          .slice(0, MAX_PHOTOS)
      : [];
  } catch {
    return [];
  }
}

/** Saves the list. Returns false when it doesn't fit (storage full). */
export function savePhotos(photos) {
  try {
    localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(photos));
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads an image file and returns a smaller JPEG data URL. Re-encoding through
 * a canvas also strips metadata such as GPS location. Rejects files that are
 * not readable images, too large, or too many pixels.
 */
export async function shrinkImage(file) {
  if (!file.type.startsWith('image/') || file.size > MAX_PHOTO_FILE_BYTES) {
    throw new Error('Not an image, or the file is too large.');
  }
  const bitmap = await createImageBitmap(file);
  if (bitmap.width * bitmap.height > MAX_PIXELS) {
    bitmap.close?.();
    throw new Error('Image has too many pixels.');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

export const newPhotoId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
