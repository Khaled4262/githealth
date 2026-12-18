/**
 * usePhotos — the user's own photos for the lion panel, saved to localStorage.
 */
import { useCallback, useState } from 'react';
import { loadPhotos, newPhotoId, savePhotos, shrinkImage } from '../utils/photos.js';

export function usePhotos() {
  const [photos, setPhotos] = useState(loadPhotos);

  /**
   * Adds image files. Returns how many were added and how many failed
   * (not an image, or no room left in storage).
   */
  const addFiles = useCallback(async (files) => {
    let next = loadPhotos();
    let added = 0;
    let failed = 0;

    for (const file of files) {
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
    return { added, failed };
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
