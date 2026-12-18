/**
 * The user's photos shown in the lion panel's slideshow.
 *
 * Photos are shrunk (longest side ≤ 1200px, JPEG) before saving so a handful
 * fit in localStorage, which is shared by the web app and the extension.
 *
 * Saved shape (localStorage "githealth:photos"): [{ id, src }] where src is a data URL.
 */
import { PHOTOS_STORAGE_KEY } from '../constants.js';

const MAX_SIDE = 1200;
const JPEG_QUALITY = 0.82;

export function loadPhotos() {
  try {
    const list = JSON.parse(localStorage.getItem(PHOTOS_STORAGE_KEY) ?? '[]');
    return Array.isArray(list)
      ? list.filter((photo) => typeof photo?.id === 'string' && photo.src?.startsWith('data:image/'))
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

/** Reads an image file and returns a smaller JPEG data URL. Rejects if it isn't a readable image. */
export async function shrinkImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

export const newPhotoId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
