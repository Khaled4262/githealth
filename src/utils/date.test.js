import { describe, expect, it } from 'vitest';
import {
  addDays,
  buildCalendarWeeks,
  countDaysInclusive,
  fromDateKey,
  getMonthLabels,
  isValidDateKey,
  toDateKey,
} from './date.js';

describe('date keys', () => {
  it('formats local dates with zero padding', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('round-trips between keys and dates', () => {
    expect(toDateKey(fromDateKey('2026-09-15'))).toBe('2026-09-15');
  });

  it('rejects malformed or impossible dates', () => {
    expect(isValidDateKey('2026-02-28')).toBe(true);
    expect(isValidDateKey('2026-02-30')).toBe(false);
    expect(isValidDateKey('2026-9-15')).toBe(false);
    expect(isValidDateKey(20260915)).toBe(false);
  });
});

describe('day math', () => {
  it('adds days across month and year boundaries', () => {
    expect(toDateKey(addDays(new Date(2025, 11, 31), 1))).toBe('2026-01-01');
  });

  it('counts days inclusively', () => {
    expect(countDaysInclusive(new Date(2026, 0, 1), new Date(2026, 11, 31))).toBe(365);
  });
});

describe('buildCalendarWeeks', () => {
  const today = new Date(2026, 8, 15);
  const weeks = buildCalendarWeeks({ start: new Date(2026, 0, 1), end: new Date(2026, 11, 31) }, today);

  it('builds full Sunday-to-Saturday weeks', () => {
    expect(weeks).toHaveLength(53);
    for (const week of weeks) {
      expect(week).toHaveLength(7);
      expect(week[0].date.getDay()).toBe(0);
    }
  });

  it('flags padding, future days and today', () => {
    const days = weeks.flat();
    expect(days.filter((day) => day.isInRange)).toHaveLength(365);
    expect(days.find((day) => day.key === '2025-12-31').isInRange).toBe(false);
    expect(days.find((day) => day.key === '2026-09-16').isFuture).toBe(true);
    expect(days.filter((day) => day.isToday).map((day) => day.key)).toEqual(['2026-09-15']);
  });

  it('labels each month once, starting with January', () => {
    const labels = getMonthLabels(weeks);
    expect(labels).toHaveLength(12);
    expect(labels[0]).toEqual({ weekIndex: 0, label: 'Jan' });
  });
});
