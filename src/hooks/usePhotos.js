/**
 * usePhotos — the user's own photos for the lion panel (at most 3), saved to localStorage.
 */
import { useCallback, useState } from 'react';
import { MAX_PHOTOS, loadPhotos, newPhotoId, savePhotos, shrinkImage } from '../utils/photos.js';

export function usePhotos() {
  const [photos, setPhotos] = useState(loadPhotos);

  /**
   * Adds image files, up to the 3-photo limit. Returns how many were added, how
   * many failed (not an image, or storage full) and how many were left out
   * because the limit was reached.
   */
  const addFiles = useCallback(async (files) => {
    let next = loadPhotos();
    let added = 0;
    let failed = 0;
    const room = Math.max(0, MAX_PHOTOS - next.length);
    const overLimit = Math.max(0, files.length - room);

    for (const file of files.slice(0, room)) {
      try {
        const candidate = [...next, { id: newPhotoId(), src: await shrinkImage(file) }];
        if (!savePhotos(candidate)) {
          failed++;
          continue;
        }
        next = candidate;
        added++;
      } catch {
        failed++;
      }
    }

    setPhotos(next);
    return { added, failed, overLimit };
  }, []);

  const removePhoto = useCallback((id) => {
    setPhotos((current) => {
      const next = current.filter((photo) => photo.id !== id);
      savePhotos(next);
      return next;
    });
  }, []);

  return { photos, addFiles, removePhoto };
}
