/**
 * useLockedDays — the single source of truth for which days are locked in.
 *
 * State is a Set of date keys ("YYYY-MM-DD"). A Set gives O(1) lookups when
 * rendering hundreds of graph squares. Every change is saved to localStorage.
 *
 * Sets are never mutated in place: each update creates a new Set so React
 * notices the change and re-renders.
 */
import { useCallback, useEffect, useState } from 'react';
import { loadLockedDays, saveLockedDays } from '../utils/storage.js';

export function useLockedDays() {
  // Passing the function (not calling it) means localStorage is read only once.
  const [lockedDays, setLockedDays] = useState(loadLockedDays);

  useEffect(() => {
    saveLockedDays(lockedDays);
  }, [lockedDays]);

  /** Locks in a day, or un-locks it if it was already locked in. */
  const toggleDay = useCallback((dateKey) => {
    setLockedDays((previous) => {
      const next = new Set(previous);
      if (next.has(dateKey)) {
        next.delete(dateKey);
      } else {
        next.add(dateKey);
      }
      return next;
    });
  }, []);

  /** Adds days from an imported backup. Merges: days already locked in stay locked in. */
  const importDays = useCallback((dateKeys) => {
    setLockedDays((previous) => new Set([...previous, ...dateKeys]));
  }, []);

  return { lockedDays, toggleDay, importDays };
}
