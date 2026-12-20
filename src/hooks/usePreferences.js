/**
 * usePreferences — app preferences (see utils/preferences.js), saved on every change.
 */
import { useCallback, useState } from 'react';
import { loadPreferences, normalizePreferences, savePreferences } from '../utils/preferences.js';

export function usePreferences() {
  const [preferences, setPreferences] = useState(loadPreferences);

  /** Merges `changes` into the preferences and saves them. */
  const updatePreferences = useCallback((changes) => {
    setPreferences((current) => {
      const next = normalizePreferences({ ...current, ...changes });
      savePreferences(next);
      return next;
    });
  }, []);

  return { preferences, updatePreferences };
}
