/**
 * Weather for the today bar, from Open-Meteo (free, no API key, no account).
 *
 * Privacy: the only thing ever sent is the city the user typed (to find it) and
 * that city's coordinates (to get its weather). No browser location, no IDs,
 * no cookies (`credentials: 'omit'`), and nothing is sent until a city is set.
 *
 * Readings are cached in localStorage and refreshed at most every 30 minutes.
 */
import { WEATHER_STORAGE_KEY } from '../constants.js';
import { normalizeCity } from './preferences.js';

/** The only hosts the app talks to. Also listed in the Content Security Policies. */
export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/** How long a reading stays fresh. */
export const WEATHER_REFRESH_MS = 30 * 60 * 1000;

const MAX_CITY_RESULTS = 5;
/** Responses bigger than this are not what we asked for, so they're refused. */
const MAX_RESPONSE_BYTES = 64 * 1024;

async function getJson(url, signal) {
  const response = await fetch(url, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Weather service answered ${response.status}.`);
  const text = await response.text();
  if (text.length > MAX_RESPONSE_BYTES) throw new Error('Weather service sent too much data.');
  return JSON.parse(text);
}

/**
 * Finds cities matching what the user typed.
 * @returns {Promise<NonNullable<ReturnType<typeof normalizeCity>>[]>}
 */
export async function searchCities(query, signal) {
  const name = query.trim().slice(0, 80);
  if (name.length < 2) return [];
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({ name, count: String(MAX_CITY_RESULTS), language: 'en', format: 'json' });
  const data = await getJson(url, signal);
  const results = Array.isArray(data?.results) ? data.results.slice(0, MAX_CITY_RESULTS) : [];
  return results.map((result) => normalizeCity({ ...result, region: result?.admin1 })).filter(Boolean);
}

/**
 * Current temperature and conditions for a city.
 * @returns {Promise<{ temperatureC: number, code: number, isDay: boolean }>}
 */
export async function fetchCurrentWeather(city, signal) {
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude: city.latitude.toFixed(2), // ~1 km is plenty for weather
    longitude: city.longitude.toFixed(2),
    current: 'temperature_2m,weather_code,is_day',
    timezone: 'auto',
  });
  const data = await getJson(url, signal);
  const current = data?.current;
  if (!Number.isFinite(current?.temperature_2m) || !Number.isInteger(current?.weather_code)) {
    throw new Error('Unexpected weather data.');
  }
  return { temperatureC: current.temperature_2m, code: current.weather_code, isDay: current.is_day !== 0 };
}

/** Same place for caching purposes (coordinates rounded like the request). */
export const cityKey = (city) => `${city.latitude.toFixed(2)},${city.longitude.toFixed(2)}`;

/** The cached reading for `city`, or null if there is none or it's for another place. */
export function loadCachedWeather(city) {
  try {
    const cached = JSON.parse(localStorage.getItem(WEATHER_STORAGE_KEY));
    if (
      cached?.cityKey === cityKey(city) &&
      Number.isFinite(cached.fetchedAt) &&
      Number.isFinite(cached.temperatureC) &&
      Number.isInteger(cached.code)
    ) {
      return {
        temperatureC: cached.temperatureC,
        code: cached.code,
        isDay: cached.isDay !== false,
        fetchedAt: cached.fetchedAt,
      };
    }
  } catch {
    // Missing or broken cache: fetch a fresh reading.
  }
  return null;
}

export function saveCachedWeather(city, reading) {
  try {
    localStorage.setItem(WEATHER_STORAGE_KEY, JSON.stringify({ cityKey: cityKey(city), ...reading }));
  } catch {
    // Not critical: we'll just fetch again next time.
  }
}

export function clearCachedWeather() {
  try {
    localStorage.removeItem(WEATHER_STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}

/** Rounded temperature in the chosen unit, e.g. "3°" or "37°". */
export function formatTemperature(temperatureC, unit) {
  const value = unit === 'f' ? (temperatureC * 9) / 5 + 32 : temperatureC;
  const rounded = Math.round(value);
  return `${Object.is(rounded, -0) ? 0 : rounded}°${unit === 'f' ? 'F' : 'C'}`;
}

/**
 * Plain-language conditions and an icon name for a WMO weather code
 * (the codes Open-Meteo uses).
 * @returns {{ label: string, icon: 'clear' | 'partly' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm' }}
 */
export function describeWeather(code) {
  if (code === 0) return { label: 'Clear', icon: 'clear' };
  if (code === 1 || code === 2) return { label: 'Partly cloudy', icon: 'partly' };
  if (code === 3) return { label: 'Cloudy', icon: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Fog', icon: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'rain' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: 'Rain', icon: 'rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'Snow', icon: 'snow' };
  if (code >= 95 && code <= 99) return { label: 'Thunderstorm', icon: 'storm' };
  return { label: 'Weather', icon: 'cloud' };
}
