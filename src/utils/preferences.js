/**
 * App preferences, saved under "githealth:preferences".
 *
 * Shape:
 *   {
 *     runnerPosition: 'top' | 'inside',   // runner on the bar's top edge, or inside the bar
 *     temperatureUnit: 'c' | 'f',
 *     city: { name, region, country, latitude, longitude } | null,   // for the weather
 *     photoAutoplay: boolean,             // photo widget turns to the next photo by itself
 *     tutorialDone: boolean,
 *   }
 *
 * Everything read back is validated field by field, so a hand-edited or broken
 * value falls back to the default instead of breaking the app.
 */
import { PREFERENCES_STORAGE_KEY } from '../constants.js';
import { readJson, writeJson } from './localStore.js';

const RUNNER_POSITIONS = ['top', 'inside'];
const TEMPERATURE_UNITS = ['c', 'f'];

/** Longest city, region or country name we keep (real names are far shorter). */
const MAX_NAME_LENGTH = 80;

export function defaultPreferences() {
  return {
    runnerPosition: 'top',
    temperatureUnit: 'c',
    city: null,
    photoAutoplay: true,
    tutorialDone: false,
    tutorialVersion: 0,
  };
}

const cleanName = (value) =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, MAX_NAME_LENGTH) : '';

const isCoordinate = (value, limit) => Number.isFinite(value) && Math.abs(value) <= limit;

/** A city we can ask the weather for, or null if `value` isn't one. */
export function normalizeCity(value) {
  if (!value || typeof value !== 'object') return null;
  const name = cleanName(value.name);
  if (!name || !isCoordinate(value.latitude, 90) || !isCoordinate(value.longitude, 180)) return null;
  return {
    name,
    region: cleanName(value.region),
    country: cleanName(value.country),
    latitude: value.latitude,
    longitude: value.longitude,
  };
}

/** Keeps only known fields with valid values; anything else gets its default. */
export function normalizePreferences(value) {
  const defaults = defaultPreferences();
  if (!value || typeof value !== 'object') return defaults;
  return {
    runnerPosition: RUNNER_POSITIONS.includes(value.runnerPosition)
      ? value.runnerPosition
      : defaults.runnerPosition,
    temperatureUnit: TEMPERATURE_UNITS.includes(value.temperatureUnit)
      ? value.temperatureUnit
      : defaults.temperatureUnit,
    city: normalizeCity(value.city),
    photoAutoplay: value.photoAutoplay !== false,
    tutorialDone: value.tutorialDone === true,
    tutorialVersion: Number.isInteger(value.tutorialVersion) ? value.tutorialVersion : 0,
  };
}

export const loadPreferences = () => normalizePreferences(readJson(PREFERENCES_STORAGE_KEY));

/** If saving fails (storage full), the change still applies for this visit. */
export const savePreferences = (preferences) => writeJson(PREFERENCES_STORAGE_KEY, preferences);
