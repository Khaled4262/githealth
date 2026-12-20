/**
 * Statistics derived from the set of locked-in days.
 * These are pure functions: same input → same output, no side effects,
 * which makes them easy to test (see stats.test.js).
 */
import { addDays, fromDateKey, toDateKey } from './date.js';

/**
 * Counts locked-in days between `start` and `end` (inclusive).
 * Date keys compare correctly as strings, so no Date parsing is needed.
 */
export function countLockedInRange(lockedDays, start, end) {
  const startKey = toDateKey(start);
  const endKey = toDateKey(end);

  let count = 0;
  for (const key of lockedDays) {
    if (key >= startKey && key <= endKey) count++;
  }
  return count;
}

/**
 * The longest run of consecutive locked-in days ever recorded, with its first
 * and last day. If two runs are equally long, the more recent one wins.
 *
 * @param {Set<string>} lockedDays
 * @returns {{ length: number, start: string | null, end: string | null }}  Date keys, or null with no data.
 */
export function getLongestStreak(lockedDays) {
  const sortedKeys = [...lockedDays].sort();

  let best = { length: 0, start: null, end: null };
  let runStart = null;
  let runLength = 0;
  let previousKey = null;

  for (const key of sortedKeys) {
    const isNextDay = previousKey !== null && toDateKey(addDays(fromDateKey(previousKey), 1)) === key;
    if (isNextDay) {
      runLength++;
    } else {
      runStart = key;
      runLength = 1;
    }
    if (runLength >= best.length) best = { length: runLength, start: runStart, end: key };
    previousKey = key;
  }
  return best;
}

/**
 * Numbers for the small dashboard widgets next to the lion.
 *
 * @param {Set<string>} lockedDays
 * @param {Date} today  Today at local midnight.
 * @returns {{
 *   lastSevenDays: { key: string, date: Date, isLocked: boolean, isToday: boolean }[],
 *   weekLocked: number,
 *   totalLocked: number,
 *   consistency: number,   // 0–100, share of the last 365 days locked in
 * }}
 */
export function computeWidgetStats(lockedDays, today) {
  const todayKey = toDateKey(today);

  const lastSevenDays = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = addDays(today, -offset);
    const key = toDateKey(date);
    lastSevenDays.push({ key, date, isLocked: lockedDays.has(key), isToday: key === todayKey });
  }

  const yearCount = countLockedInRange(lockedDays, addDays(today, -364), today);

  // Only days up to today count toward the all-time total.
  let totalLocked = 0;
  for (const key of lockedDays) {
    if (key <= todayKey) totalLocked++;
  }

  return {
    lastSevenDays,
    weekLocked: lastSevenDays.filter((day) => day.isLocked).length,
    totalLocked,
    consistency: Math.round((yearCount / 365) * 100),
  };
}
