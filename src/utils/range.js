/**
 * Time-range helpers for the graph's range selector.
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

/**
 * Options for the range <select>: "Last 12 months", then every year from the
 * current one back to the earliest year that has data.
 *
 * @param {Set<string>} lockedDays
 * @param {Date} today
 * @returns {{ value: string, label: string }[]}
 */
export function getRangeOptions(lockedDays, today) {
  const currentYear = today.getFullYear();

  let earliestYear = currentYear;
  for (const key of lockedDays) {
    earliestYear = Math.min(earliestYear, Number(key.slice(0, 4)));
  }

  const options = [{ value: RANGE_LAST_YEAR, label: 'Last 12 months' }];
  for (let year = currentYear; year >= earliestYear; year--) {
    options.push({ value: String(year), label: String(year) });
  }
  return options;
}

/** Phrase used in sentences, e.g. "in the last year" or "in 2025". */
export function getRangeLabel(rangeId) {
  return rangeId === RANGE_LAST_YEAR ? 'in the last year' : `in ${rangeId}`;
}
