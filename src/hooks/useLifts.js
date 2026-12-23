/**
 * useLifts — lift PRs and the kg/lb unit, saved to localStorage.
 * PRs are changed only from Settings ("Add PR"); the PR cube just reads them.
 */
import { useCallback } from 'react';
import { LIFTS_STORAGE_KEY } from '../constants.js';
import { useSharedStorage } from './useSharedStorage.js';
import { toDateKey } from '../utils/date.js';
import { loadLiftData, normalizeLiftData, saveLiftData } from '../utils/lifts.js';

export function useLifts() {
  const [liftData, setLiftData] = useSharedStorage(LIFTS_STORAGE_KEY, loadLiftData, saveLiftData);

  const setUnit = useCallback((unit) => setLiftData((data) => ({ ...data, unit })), [setLiftData]);

  /** Saves a new PR for one lift. `date` is a "YYYY-MM-DD" key; it defaults to today. */
  const saveLift = useCallback(
    (liftId, { weightKg, bodyweightKg, sets, reps, date }) =>
      setLiftData((data) =>
        // Normalized like stored data, so out-of-range values never get saved.
        normalizeLiftData({
          ...data,
          lifts: {
            ...data.lifts,
            [liftId]: { weightKg, bodyweightKg, sets, reps, date: date || toDateKey(new Date()) },
          },
        }),
      ),
    [setLiftData],
  );

  /** Replaces everything, e.g. with PRs restored from a backup file (already normalized). */
  const replaceLiftData = useCallback((data) => setLiftData(data), [setLiftData]);

  return { liftData, setUnit, saveLift, replaceLiftData };
}
