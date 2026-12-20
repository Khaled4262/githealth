import { describe, expect, it } from 'vitest';
import {
  bodyweightRatio,
  defaultLiftData,
  fromDisplayWeight,
  normalizeLiftData,
  toDisplayWeight,
} from './lifts.js';

describe('weight conversion', () => {
  it('shows kilograms as-is and pounds converted, to one decimal', () => {
    expect(toDisplayWeight(100, 'kg')).toBe(100);
    expect(toDisplayWeight(100, 'lb')).toBe(220.5);
    expect(toDisplayWeight(null, 'lb')).toBeNull();
  });

  it('round-trips a typed pound value through kilograms', () => {
    expect(toDisplayWeight(fromDisplayWeight('225', 'lb'), 'lb')).toBe(225);
  });

  it('treats empty, zero or junk input as no value', () => {
    expect(fromDisplayWeight('', 'kg')).toBeNull();
    expect(fromDisplayWeight('0', 'kg')).toBeNull();
    expect(fromDisplayWeight('abc', 'lb')).toBeNull();
  });
});

describe('normalizeLiftData', () => {
  it('falls back to defaults for missing or broken data', () => {
    expect(normalizeLiftData(null)).toEqual(defaultLiftData());
    expect(normalizeLiftData('nope')).toEqual(defaultLiftData());
  });

  it('keeps valid values and clamps set and rep counts', () => {
    const data = normalizeLiftData({
      unit: 'lb',
      lifts: {
        bench: { weightKg: 100, bodyweightKg: 80, sets: 0, reps: 250, date: '2026-12-01' },
        deadlift: { weightKg: -5, sets: 3, reps: 5, date: 'not a date' },
      },
    });
    expect(data.unit).toBe('lb');
    expect(data.lifts.bench).toEqual({
      weightKg: 100,
      bodyweightKg: 80,
      sets: 1,
      reps: 99,
      date: '2026-12-01',
    });
    expect(data.lifts.deadlift).toEqual({ weightKg: null, bodyweightKg: null, sets: 3, reps: 5, date: null });
  });

  it('copies an old shared bodyweight onto each PR', () => {
    const data = normalizeLiftData({
      bodyweightKg: 82,
      lifts: { bench: { weightKg: 100, sets: 1, reps: 1 } },
    });
    expect(data.lifts.bench.bodyweightKg).toBe(82);
  });
});

describe('bodyweightRatio', () => {
  it('is the lift divided by bodyweight, or null when either is missing', () => {
    expect(bodyweightRatio(120, 80)).toBe(1.5);
    expect(bodyweightRatio(120, null)).toBeNull();
  });
});

describe('normalizeLiftData limits', () => {
  it('drops impossible weights', () => {
    const data = normalizeLiftData({
      lifts: { bench: { weightKg: 1e308, bodyweightKg: -5, sets: 1e9, reps: -3 } },
    });
    expect(data.lifts.bench).toEqual({ weightKg: null, bodyweightKg: null, sets: 99, reps: 1, date: null });
  });
});
