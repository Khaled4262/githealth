import { describe, expect, it } from 'vitest';
import { pickDifferent, randomInt } from './random.js';

describe('randomInt', () => {
  it('stays in range and reaches every value', () => {
    const seen = new Set();
    for (let i = 0; i < 2000; i++) {
      const value = randomInt(5);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(5);
      seen.add(value);
    }
    expect(seen.size).toBe(5);
  });

  it('is roughly uniform', () => {
    const counts = [0, 0, 0];
    for (let i = 0; i < 30000; i++) counts[randomInt(3)]++;
    for (const count of counts) expect(Math.abs(count - 10000)).toBeLessThan(600);
  });

  it('rejects bad limits', () => {
    expect(() => randomInt(0)).toThrow(RangeError);
    expect(() => randomInt(1.5)).toThrow(RangeError);
  });
});

describe('pickDifferent', () => {
  it('never repeats the previous item', () => {
    const items = ['a', 'b', 'c'];
    for (let i = 0; i < 200; i++) expect(pickDifferent(items, 'b')).not.toBe('b');
  });

  it('returns the only item when there is one', () => {
    expect(pickDifferent(['a'], 'a')).toBe('a');
  });
});
