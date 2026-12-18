/**
 * Time-range helpers for the graph.
 *
 * A "range id" is either RANGE_LAST_YEAR (rolling 12 months ending today)
 * or a year string such as "2026".
 */
import { RANGE_LAST_YEAR } from '../constants.js';
import { addDays, startOfWeek } from './date.js';

/**
 * Converts a range id into an inclusive { start, end } date range.
 *
 * @param {string} rangeId
 * @param {Date} today  Today at local midnight.
 * @returns {{ start: Date, end: Date }}
 */
export function getDateRange(rangeId, today) {
  if (rangeId === RANGE_LAST_YEAR) {
    // Start on a Sunday so the first column is a full week, like GitHub.
    return { start: startOfWeek(addDays(today, -364)), end: today };
  }

  const year = Number(rangeId);
  return { start: new Date(year, 0, 1), end: new Date(year, 11, 31) };
}
