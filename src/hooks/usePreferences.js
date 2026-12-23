/**
 * usePreferences — app preferences (see utils/preferences.js), saved on every change.
 */
import { useCallback } from 'react';
import { PREFERENCES_STORAGE_KEY } from '../constants.js';
import { useSharedStorage } from './useSharedStorage.js';
import { loadPreferences, normalizePreferences, savePreferences } from '../utils/preferences.js';

export function usePreferences() {
  const [preferences, setPreferences] = useSharedStorage(
    PREFERENCES_STORAGE_KEY,
    loadPreferences,
    savePreferences,
  );

  /** Merges `changes` into the preferences and saves them. */
  const updatePreferences = useCallback(
    (changes) => {
      setPreferences((current) => normalizePreferences({ ...current, ...changes }));
    },
    [setPreferences],
  );

  return { preferences, updatePreferences };
}
