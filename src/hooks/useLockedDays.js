/**
 * useLockedDays — the single source of truth for which days are locked in.
 *
 * State is a Set of date keys ("YYYY-MM-DD"). A Set gives O(1) lookups when
 * rendering hundreds of graph squares. Every change is saved to localStorage.
 *
 * Sets are never mutated in place: each update creates a new Set so React
 * notices the change and re-renders.
 */
import { useCallback } from 'react';
import { STORAGE_KEY } from '../constants.js';
import { useSharedStorage } from './useSharedStorage.js';
import { loadLockedDays, saveLockedDays } from '../utils/storage.js';

export function useLockedDays() {
  const [lockedDays, setLockedDays] = useSharedStorage(STORAGE_KEY, loadLockedDays, saveLockedDays);

  /** Locks in a day, or un-locks it if it was already locked in. */
  const toggleDay = useCallback(
    (dateKey) => {
      setLockedDays((previous) => {
        const next = new Set(previous);
        if (next.has(dateKey)) {
          next.delete(dateKey);
        } else {
          next.add(dateKey);
        }
        return next;
      });
    },
    [setLockedDays],
  );

  /** Replaces every day with the days from an imported backup (days missing from it are removed). */
  const importDays = useCallback(
    (dateKeys) => {
      setLockedDays(new Set(dateKeys));
    },
    [setLockedDays],
  );

  return { lockedDays, toggleDay, importDays };
}
