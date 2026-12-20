/**
 * Date helpers.
 *
 * Every day in the app is identified by a "date key": a local-time string in
 * the form YYYY-MM-DD (e.g. "2026-09-15"). Date keys are:
 *   - timezone-safe (we never use toISOString(), which converts to UTC),
 *   - easy to store as JSON,
 *   - sortable/comparable as plain strings ("2026-01-02" < "2026-01-10").
 *
 * All Date objects created here are set to local midnight.
 */
import { MIN_WEEKS_BETWEEN_MONTH_LABELS, MONTH_LABELS } from '../constants.js';

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Converts a Date to its local "YYYY-MM-DD" key. */
export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Converts a "YYYY-MM-DD" key back into a Date at local midnight. */
export function fromDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** True if `key` is a well-formed, real calendar date (rejects "2026-02-30"). */
export function isValidDateKey(key) {
  if (typeof key !== 'string' || !DATE_KEY_PATTERN.test(key)) return false;
  return toDateKey(fromDateKey(key)) === key;
}

/** Returns a new Date at local midnight of the given date. */
export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Returns a new Date `amount` days away (negative goes back).
 * Uses calendar math instead of adding milliseconds, so daylight-saving
 * changes can never skip or repeat a day.
 */
export function addDays(date, amount) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

/** Sunday of the week containing `date`. */
export function startOfWeek(date) {
  return addDays(date, -date.getDay());
}

/** Saturday of the week containing `date`. */
export function endOfWeek(date) {
  return addDays(date, 6 - date.getDay());
}

/** Number of days from `start` to `end`, counting both ends. */
export function countDaysInclusive(start, end) {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  // Math.round absorbs the ±1 hour difference a DST change can introduce.
  return Math.round((startOfDay(end) - startOfDay(start)) / MS_PER_DAY) + 1;
}

/** Human-friendly date, e.g. "Tue, Sep 15, 2026". */
export function formatLongDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Short date such as "Dec 13", or "Dec 13, 2026" with `withYear`.
 * @param {Date | string} date  A Date or a date key.
 */
export function formatShortDate(date, { withYear = false } = {}) {
  const value = typeof date === 'string' ? fromDateKey(date) : date;
  return value.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(withYear && { year: 'numeric' }),
  });
}

/**
 * @typedef {Object} CalendarDay
 * @property {string}  key        Date key ("YYYY-MM-DD").
 * @property {Date}    date       The day at local midnight.
 * @property {boolean} isInRange  False for padding days outside the selected range.
 * @property {boolean} isFuture   True for days after today (cannot be toggled).
 * @property {boolean} isToday
 */

/**
 * Builds the graph's columns. Each week is an array of 7 days (Sunday → Saturday).
 * The first/last weeks are padded with out-of-range days so every column is full.
 *
 * @param {{ start: Date, end: Date }} range  Inclusive range to display.
 * @param {Date} today                        Today at local midnight.
 * @returns {CalendarDay[][]}
 */
export function buildCalendarWeeks(range, today) {
  const todayKey = toDateKey(today);
  const lastDay = endOfWeek(range.end);
  const weeks = [];

  let cursor = startOfWeek(range.start);
  while (cursor <= lastDay) {
    const week = [];
    for (let weekday = 0; weekday < 7; weekday++) {
      const key = toDateKey(cursor);
      week.push({
        key,
        date: cursor,
        isInRange: cursor >= range.start && cursor <= range.end,
        isFuture: cursor > today,
        isToday: key === todayKey,
      });
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }

  return weeks;
}

/**
 * Works out where month names go above the graph.
 * A label is placed on the first week whose first in-range day is in a new month.
 *
 * @param {CalendarDay[][]} weeks
 * @returns {{ weekIndex: number, label: string }[]}
 */
export function getMonthLabels(weeks) {
  const labels = [];
  let previousMonth = null;

  weeks.forEach((week, weekIndex) => {
    const firstDayInRange = week.find((day) => day.isInRange);
    if (!firstDayInRange) return;

    const month = firstDayInRange.date.getMonth();
    if (month !== previousMonth) {
      labels.push({ weekIndex, label: MONTH_LABELS[month] });
      previousMonth = month;
    }
  });

  // Hide a label that sits too close to the next one (usually a partial first month).
  return labels.filter((label, index) => {
    const next = labels[index + 1];
    return !next || next.weekIndex - label.weekIndex >= MIN_WEEKS_BETWEEN_MONTH_LABELS;
  });
}
