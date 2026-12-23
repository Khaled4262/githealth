import { describe, expect, it } from 'vitest';
import { defaultPreferences, normalizeCity, normalizePreferences } from './preferences.js';

describe('normalizePreferences', () => {
  it('falls back to defaults for missing or broken values', () => {
    expect(normalizePreferences(null)).toEqual(defaultPreferences());
    expect(normalizePreferences('oops')).toEqual(defaultPreferences());
    expect(
      normalizePreferences({ runnerPosition: 'sideways', temperatureUnit: 'k', tutorialDone: 'yes' }),
    ).toEqual(defaultPreferences());
  });

  it('keeps prior acceptance while marking the revised tour unseen', () => {
    const previous = normalizePreferences({ tutorialDone: true });
    expect(previous).toMatchObject({ tutorialDone: true, tutorialVersion: 0 });
  });

  it('keeps valid values and drops unknown fields', () => {
    const result = normalizePreferences({
      runnerPosition: 'inside',
      temperatureUnit: 'f',
      tutorialDone: true,
      tutorialVersion: 2,
      extra: 1,
    });
    expect(result).toEqual({
      runnerPosition: 'inside',
      temperatureUnit: 'f',
      city: null,
      photoAutoplay: true,
      tutorialDone: true,
      tutorialVersion: 2,
    });
  });

  it('ignores prototype keys from saved JSON', () => {
    const result = normalizePreferences(
      JSON.parse('{"__proto__": {"polluted": true}, "runnerPosition": "top"}'),
    );
    expect(result.polluted).toBeUndefined();
    expect({}.polluted).toBeUndefined();
  });
});

describe('normalizeCity', () => {
  it('accepts a real city', () => {
    expect(
      normalizeCity({
        name: ' Halifax ',
        region: 'Nova Scotia',
        country: 'Canada',
        latitude: 44.65,
        longitude: -63.58,
      }),
    ).toEqual({
      name: 'Halifax',
      region: 'Nova Scotia',
      country: 'Canada',
      latitude: 44.65,
      longitude: -63.58,
    });
  });

  it('rejects bad coordinates, missing names and non-objects', () => {
    expect(normalizeCity({ name: 'X', latitude: 91, longitude: 0 })).toBeNull();
    expect(normalizeCity({ name: 'X', latitude: '44', longitude: 0 })).toBeNull();
    expect(normalizeCity({ name: 'X', latitude: Number.NaN, longitude: 0 })).toBeNull();
    expect(normalizeCity({ name: '', latitude: 1, longitude: 1 })).toBeNull();
    expect(normalizeCity('Halifax')).toBeNull();
  });

  it('caps long names and treats markup as plain text', () => {
    const city = normalizeCity({
      name: '<img src=x onerror=alert(1)>'.repeat(10),
      latitude: 1,
      longitude: 1,
    });
    expect(city.name.length).toBe(80);
  });
});
