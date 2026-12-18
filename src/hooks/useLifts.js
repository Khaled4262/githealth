/**
 * useLifts — lift PRs and the kg/lb unit, saved to localStorage.
 * PRs are changed only from Settings ("Add PR"); the PR cube just reads them.
 */
import { useCallback, useEffect, useState } from 'react';
import { toDateKey } from '../utils/date.js';
import { loadLiftData, saveLiftData } from '../utils/lifts.js';

export function useLifts() {
  const [liftData, setLiftData] = useState(loadLiftData);

  useEffect(() => {
    saveLiftData(liftData);
  }, [liftData]);

  const setUnit = useCallback((unit) => setLiftData((data) => ({ ...data, unit })), []);

  /** Saves a new PR for one lift. `date` is a "YYYY-MM-DD" key; it defaults to today. */
  const saveLift = useCallback(
    (liftId, { weightKg, bodyweightKg, sets, reps, date }) =>
      setLiftData((data) => ({
        ...data,
        lifts: {
          ...data.lifts,
          [liftId]: { weightKg, bodyweightKg, sets, reps, date: date || toDateKey(new Date()) },
        },
      })),
    [],
  );

  /** Replaces everything, e.g. with PRs restored from a backup file (already normalized). */
  const replaceLiftData = useCallback((data) => setLiftData(data), []);

  return { liftData, setUnit, saveLift, replaceLiftData };
}
