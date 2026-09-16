import { describe, expect, it } from 'vitest';
import { parseLockedDays, serializeLockedDays } from './storage.js';

describe('parseLockedDays', () => {
  it('reads the standard backup shape', () => {
    const text = JSON.stringify({ version: 1, lockedDays: ['2026-09-14', '2026-09-15'] });
    expect(parseLockedDays(text)).toEqual({ days: ['2026-09-14', '2026-09-15'], skippedCount: 0 });
  });

  it('accepts a bare array and skips invalid or duplicate entries', () => {
    const text = JSON.stringify(['2026-09-15', 'nope', '2026-02-30', '2026-09-15']);
    expect(parseLockedDays(text)).toEqual({ days: ['2026-09-15'], skippedCount: 3 });
  });

  it('throws a friendly error for unusable files', () => {
    expect(() => parseLockedDays('not json')).toThrow('not valid JSON');
    expect(() => parseLockedDays('{"foo": 1}')).toThrow('lockedDays');
  });
});

describe('serializeLockedDays', () => {
  it('produces sorted, versioned data that parses back identically', () => {
    const data = serializeLockedDays(new Set(['2026-09-15', '2026-01-01']));
    expect(data).toEqual({ version: 1, lockedDays: ['2026-01-01', '2026-09-15'] });
    expect(parseLockedDays(JSON.stringify(data)).days).toEqual(data.lockedDays);
  });
});
