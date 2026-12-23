import { describe, expect, it } from 'vitest';
import {
  buildBackup,
  clearAllData,
  parseBackupPrs,
  parseLockedDays,
  serializeLockedDays,
} from './storage.js';
import { defaultLiftData } from './lifts.js';

describe('parseLockedDays', () => {
  it('reads the standard backup shape', () => {
    const text = JSON.stringify({ version: 1, lockedDays: ['2026-09-14', '2026-09-15'] });
    expect(parseLockedDays(text)).toEqual({ days: ['2026-09-14', '2026-09-15'], skippedCount: 0 });
  });

  it('accepts a bare array and skips invalid or duplicate entries', () => {
    const text = JSON.stringify(['2026-09-15', 'nope', '2026-02-30', '2026-09-15']);
    expect(parseLockedDays(text)).toEqual({ days: ['2026-09-15'], skippedCount: 3 });
  });

  it('rejects invalid dates before replacement but accepts duplicates and empty calendars', () => {
    const strict = { strict: true };
    expect(() => parseLockedDays('["2026-01-01","bad"]', strict)).toThrow('Invalid calendar dates');
    expect(parseLockedDays('["2026-01-01","2026-01-01"]', strict).days).toEqual(['2026-01-01']);
    expect(parseLockedDays('{"lockedDays":[]}', strict).days).toEqual([]);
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

describe('backup PRs', () => {
  it('includes the PRs in the backup and reads them back', () => {
    const prs = defaultLiftData();
    prs.lifts.bench = { weightKg: 100, bodyweightKg: 80, sets: 1, reps: 3, date: '2026-12-18' };
    const text = JSON.stringify(buildBackup(new Set(['2026-12-18']), prs));

    expect(parseLockedDays(text).days).toEqual(['2026-12-18']);
    expect(parseBackupPrs(text)).toEqual(prs);
  });

  it('rejects malformed PRs instead of restoring empty records', () => {
    for (const prs of [{}, { lifts: { bench: { weightKg: -1 } } }]) {
      expect(() => parseBackupPrs(JSON.stringify({ prs }))).toThrow('Invalid PR data');
    }
  });

  it('returns null for older backups without PRs', () => {
    expect(parseBackupPrs(JSON.stringify({ version: 1, lockedDays: [] }))).toBeNull();
  });
});

describe('clearAllData', () => {
  it("removes only GitHealth's keys", () => {
    const store = new Map([
      ['githealth:locked-days', '[]'],
      ['githealth:photos', '[]'],
      ['other-app', 'keep me'],
    ]);
    globalThis.localStorage = {
      get length() {
        return store.size;
      },
      key: (index) => [...store.keys()][index] ?? null,
      removeItem: (key) => store.delete(key),
    };

    expect(clearAllData()).toBe(2);
    expect([...store.keys()]).toEqual(['other-app']);
    delete globalThis.localStorage;
  });
});
