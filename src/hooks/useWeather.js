/**
 * useWeather — the current weather for the chosen city (or null when no city is set).
 *
 * Light on resources: one request per 30 minutes at most, served from the
 * cache across reloads and between the popup and the tracker. No timers run
 * while the tab is hidden; it catches up when the tab is shown again.
 */
import { WEATHER_STORAGE_KEY } from '../constants.js';
import { useEffect, useState } from 'react';
import {
  WEATHER_REFRESH_MS,
  fetchCurrentWeather,
  loadCachedWeather,
  saveCachedWeather,
} from '../utils/weather.js';

/**
 * @returns {{ reading: { temperatureC: number, code: number, isDay: boolean, fetchedAt: number } | null, failed: boolean }}
 *   `failed` is true when the last attempt failed and there's no reading to show.
 */
export function useWeather(city) {
  const [reading, setReading] = useState(() => (city ? loadCachedWeather(city) : null));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (!city) {
      setReading(null);
      return undefined;
    }

    setReading(loadCachedWeather(city));
    let controller = null;
    let timer = null;

    async function refresh() {
      clearTimeout(timer);
      if (document.hidden) return; // resumes on visibilitychange

      const cached = loadCachedWeather(city);
      const age = cached ? Date.now() - cached.fetchedAt : Infinity;
      if (cached) setReading(cached);

      if (age >= WEATHER_REFRESH_MS) {
        controller?.abort();
        controller = new AbortController();
        try {
          const fresh = { ...(await fetchCurrentWeather(city, controller.signal)), fetchedAt: Date.now() };
          saveCachedWeather(city, fresh);
          setReading(fresh);
          setFailed(false);
        } catch (error) {
          if (error.name === 'AbortError') return;
          // Offline or the service is down: keep the last reading (if any) and try later.
          setFailed(true);
        }
      }
      const wait = age >= WEATHER_REFRESH_MS ? WEATHER_REFRESH_MS : WEATHER_REFRESH_MS - age;
      timer = setTimeout(refresh, wait);
    }

    function onStorage(event) {
      if (event.key === WEATHER_STORAGE_KEY) setReading(loadCachedWeather(city));
    }
    window.addEventListener('storage', onStorage);
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      controller?.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [city]);

  return { reading: city ? reading : null, failed: city ? failed && !reading : false };
}
