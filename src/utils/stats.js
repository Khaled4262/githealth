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
 * Length of the streak that is still "alive".
 * If today isn't locked in yet, the streak ending yesterday still counts —
 * you have until the end of today to keep it going.
 */
export function getCurrentStreak(lockedDays, today) {
  let cursor = lockedDays.has(toDateKey(today)) ? today : addDays(today, -1);

  let streak = 0;
  while (lockedDays.has(toDateKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive locked-in days ever recorded. */
export function getLongestStreak(lockedDays) {
  const sortedKeys = [...lockedDays].sort();

  let longest = 0;
  let current = 0;
  let previousKey = null;

  for (const key of sortedKeys) {
    const isNextDay =
      previousKey !== null && toDateKey(addDays(fromDateKey(previousKey), 1)) === key;

    current = isNextDay ? current + 1 : 1;
    longest = Math.max(longest, current);
    previousKey = key;
  }
  return longest;
}

/**
 * All numbers shown in the stats row, computed in one place.
 *
 * @param {Set<string>} lockedDays
 * @param {{ start: Date, end: Date }} range  The range selected in the graph.
 * @param {Date} today
 */
export function computeStats(lockedDays, range, today) {
  // Only count days that have already happened.
  const hasStarted = range.start <= today;
  const countedEnd = range.end < today ? range.end : today;

  return {
    lockedInRange: hasStarted ? countLockedInRange(lockedDays, range.start, countedEnd) : 0,
    currentStreak: getCurrentStreak(lockedDays, today),
    longestStreak: getLongestStreak(lockedDays),
  };
}
