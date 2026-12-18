import { describe, expect, it } from 'vitest';
import { computeStats, computeWidgetStats, getCurrentStreak, getLongestStreak } from './stats.js';

const today = new Date(2026, 8, 15); // Sep 15, 2026

describe('getCurrentStreak', () => {
  it('counts back from today when today is locked in', () => {
    const days = new Set(['2026-09-13', '2026-09-14', '2026-09-15']);
    expect(getCurrentStreak(days, today)).toBe(3);
  });

  it('keeps a streak alive from yesterday until today ends', () => {
    const days = new Set(['2026-09-13', '2026-09-14']);
    expect(getCurrentStreak(days, today)).toBe(2);
  });

  it('is zero when neither today nor yesterday is locked in', () => {
    expect(getCurrentStreak(new Set(['2026-09-12']), today)).toBe(0);
  });
});

describe('getLongestStreak', () => {
  it('finds the longest run, including across month boundaries', () => {
    const days = new Set(['2026-02-05', '2026-01-30', '2026-01-31', '2026-02-01']);
    expect(getLongestStreak(days)).toBe(3);
  });

  it('is zero with no data', () => {
    expect(getLongestStreak(new Set())).toBe(0);
  });
});

describe('computeStats', () => {
  it('only counts days that have already happened in the range', () => {
    const range = { start: new Date(2026, 8, 1), end: new Date(2026, 8, 30) };
    const days = new Set(['2026-09-01', '2026-09-02', '2026-09-03', '2026-09-20']);

    const stats = computeStats(days, range, today);

    expect(stats.lockedInRange).toBe(3); // Sep 20 is in the future
  });

  it('reports streaks alongside the range count', () => {
    const range = { start: new Date(2026, 8, 1), end: new Date(2026, 8, 30) };
    const days = new Set(['2026-09-14', '2026-09-15', '2026-05-01', '2026-05-02', '2026-05-03']);

    expect(computeStats(days, range, today)).toEqual({
      lockedInRange: 2,
      currentStreak: 2,
      longestStreak: 3,
    });
  });
});

describe('computeWidgetStats', () => {
  const days = new Set(['2026-08-31', '2026-09-01', '2026-09-10', '2026-09-14', '2026-09-15', '2026-09-20']);
  const stats = computeWidgetStats(days, today);

  it('lists the last seven days, oldest first, ending today', () => {
    expect(stats.lastSevenDays.map((day) => day.key)).toEqual([
      '2026-09-09', '2026-09-10', '2026-09-11', '2026-09-12', '2026-09-13', '2026-09-14', '2026-09-15',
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
