import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeWeather, fetchCurrentWeather, formatTemperature, searchCities } from './weather.js';

const city = { name: 'Halifax', region: '', country: 'Canada', latitude: 44.6488, longitude: -63.5752 };

function mockFetch(body, { ok = true, status = 200 } = {}) {
  const fetchMock = vi.fn(async () => ({
    ok,
    status,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('fetchCurrentWeather', () => {
  it('sends only rounded coordinates, without cookies or referrer', async () => {
    const fetchMock = mockFetch({ current: { temperature_2m: -2.4, weather_code: 71, is_day: 0 } });
    const reading = await fetchCurrentWeather(city);
    expect(reading).toEqual({ temperatureC: -2.4, code: 71, isDay: false });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url.origin).toBe('https://api.open-meteo.com');
    expect(url.searchParams.get('latitude')).toBe('44.65');
    expect(url.searchParams.get('longitude')).toBe('-63.58');
    expect([...url.searchParams.keys()].sort()).toEqual(['current', 'latitude', 'longitude', 'timezone']);
    expect(options).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
  });

  it('rejects malformed, failed and oversized responses', async () => {
    mockFetch({ current: { temperature_2m: 'hot', weather_code: 1 } });
    await expect(fetchCurrentWeather(city)).rejects.toThrow();
    mockFetch({}, { ok: false, status: 500 });
    await expect(fetchCurrentWeather(city)).rejects.toThrow();
    mockFetch('x'.repeat(70 * 1024));
    await expect(fetchCurrentWeather(city)).rejects.toThrow('too much data');
  });
});

describe('searchCities', () => {
  it('keeps at most 5 valid results and drops bad ones', async () => {
    const good = {
      name: 'Halifax',
      admin1: 'Nova Scotia',
      country: 'Canada',
      latitude: 44.6,
      longitude: -63.5,
    };
    mockFetch({
      results: [good, { name: 'Bad', latitude: 999, longitude: 0 }, null, ...Array(8).fill(good)],
    });
    const results = await searchCities('Halifax');
    expect(results.length).toBe(3); // first 5 kept, 2 of those invalid
    expect(results[0]).toEqual({
      name: 'Halifax',
      region: 'Nova Scotia',
      country: 'Canada',
      latitude: 44.6,
      longitude: -63.5,
    });
  });

  it("doesn't search for less than 2 letters", async () => {
    const fetchMock = mockFetch({ results: [] });
    expect(await searchCities(' a ')).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('formatting', () => {
  it('formats temperatures in °C and °F without "-0"', () => {
    expect(formatTemperature(-0.3, 'c')).toBe('0°C');
    expect(formatTemperature(3.6, 'c')).toBe('4°C');
    expect(formatTemperature(0, 'f')).toBe('32°F');
  });

  it('describes WMO codes', () => {
    expect(describeWeather(0).label).toBe('Clear');
    expect(describeWeather(73).icon).toBe('snow');
    expect(describeWeather(96).icon).toBe('storm');
    expect(describeWeather(1234).icon).toBe('cloud');
  });
});
