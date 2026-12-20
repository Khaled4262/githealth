/**
 * The calendar's date range: the last 12 calendar months, this month included
 * (e.g. Jan 1 to today when today is in December). Starting on the 1st of a
 * month means each month name appears exactly once above the graph.
 */

/**
 * @param {Date} today  Today at local midnight.
 * @returns {{ start: Date, end: Date }}  Inclusive range.
 */
export function getLastTwelveMonths(today) {
  return { start: new Date(today.getFullYear(), today.getMonth() - 11, 1), end: today };
}
