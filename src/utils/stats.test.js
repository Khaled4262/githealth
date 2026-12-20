import { describe, expect, it } from 'vitest';
import { computeWidgetStats, getLongestStreak } from './stats.js';

const today = new Date(2026, 8, 15); // Sep 15, 2026

describe('getLongestStreak', () => {
  it('finds the longest run and its dates, including across month boundaries', () => {
    const days = new Set(['2026-02-05', '2026-01-30', '2026-01-31', '2026-02-01']);
    expect(getLongestStreak(days)).toEqual({ length: 3, start: '2026-01-30', end: '2026-02-01' });
  });

  it('picks the most recent run when two are equally long', () => {
    const days = new Set(['2026-03-01', '2026-03-02', '2026-04-10', '2026-04-11']);
    expect(getLongestStreak(days)).toEqual({ length: 2, start: '2026-04-10', end: '2026-04-11' });
  });

  it('is empty with no data', () => {
    expect(getLongestStreak(new Set())).toEqual({ length: 0, start: null, end: null });
  });
});

describe('computeWidgetStats', () => {
  const days = new Set(['2026-08-31', '2026-09-01', '2026-09-10', '2026-09-14', '2026-09-15', '2026-09-20']);
  const stats = computeWidgetStats(days, today);

  it('lists the last seven days, oldest first, ending today', () => {
    expect(stats.lastSevenDays.map((day) => day.key)).toEqual([
      '2026-09-09',
      '2026-09-10',
      '2026-09-11',
      '2026-09-12',
      '2026-09-13',
      '2026-09-14',
      '2026-09-15',
    ]);
    expect(stats.lastSevenDays.at(-1).isToday).toBe(true);
    expect(stats.weekLocked).toBe(3);
  });

  it('ignores future days in the all-time total', () => {
    expect(stats.totalLocked).toBe(5);
  });

  it('reports the share of the last 365 days as a percentage', () => {
    expect(stats.consistency).toBe(Math.round((5 / 365) * 100));
  });
});
