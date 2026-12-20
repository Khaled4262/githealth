import { describe, expect, it } from 'vitest';
import { buildCalendarWeeks, getMonthLabels, toDateKey } from './date.js';
import { getLastTwelveMonths } from './range.js';

describe('getLastTwelveMonths', () => {
  it('starts on the 1st, eleven months back, and ends today', () => {
    const today = new Date(2026, 11, 19);
    const { start, end } = getLastTwelveMonths(today);
    expect(toDateKey(start)).toBe('2026-01-01');
    expect(end).toBe(today);
  });

  it('crosses into the previous year', () => {
    expect(toDateKey(getLastTwelveMonths(new Date(2026, 2, 5)).start)).toBe('2025-04-01');
  });

  it('labels every month exactly once', () => {
    const today = new Date(2026, 11, 19);
    const labels = getMonthLabels(buildCalendarWeeks(getLastTwelveMonths(today), today)).map((m) => m.label);
    expect(labels).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ]);
  });
});
