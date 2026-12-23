/**
 * Persistence: saving to localStorage and exporting a JSON backup file.
 *
 * Saved and exported data share one shape:
 *   { "version": 1, "lockedDays": ["2026-09-14", "2026-09-15"] }
 * Backup files add the lift PRs:
 *   { "version": 1, "lockedDays": [...], "prs": { "unit": "kg", "lifts": { ... } }, "exportedAt": "…" }
 */
import { DATA_VERSION, STORAGE_KEY } from '../constants.js';
import { isValidDateKey, toDateKey } from './date.js';
import { normalizeLiftData } from './lifts.js';

/** Backups are tiny (a few KB per year); anything over this is refused before reading. */
export const MAX_IMPORT_BYTES = 1024 * 1024;

/** Builds the JSON-friendly object that represents the user's data. */
export function serializeLockedDays(lockedDays) {
  return {
    version: DATA_VERSION,
    lockedDays: [...lockedDays].sort(),
  };
}

/**
 * Parses saved JSON text.
 * Accepts the standard object shape or a bare array of date keys.
 * Invalid entries are skipped (and counted) so one bad entry can't wipe the rest.
 *
 * @param {string} text
 * @param {boolean} [options.strict] Reject malformed dates before replacing the calendar.
 * @returns {{ days: string[], skippedCount: number }}
 * @throws {Error} If the text can't be used at all.
 */
export function parseLockedDays(text, { strict = false } = {}) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Saved data is not valid JSON.');
  }

  const entries = Array.isArray(data) ? data : data?.lockedDays;
  if (!Array.isArray(entries)) {
    throw new Error('No "lockedDays" list was found in saved data.');
  }

  const valid = entries.filter(isValidDateKey);
  if (strict && valid.length !== entries.length) {
    throw new Error('Invalid calendar dates. No changes made.');
  }
  const days = [...new Set(valid)];
  return { days, skippedCount: entries.length - days.length };
}

/** Reads locked-in days from localStorage. Returns an empty Set if nothing usable is saved. */
export function loadLockedDays() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(parseLockedDays(raw).days) : new Set();
  } catch (error) {
    console.warn('GitHealth: could not load saved data.', error);
    return new Set();
  }
}

/** Writes locked-in days to localStorage. */
export function saveLockedDays(lockedDays) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeLockedDays(lockedDays)));
  } catch (error) {
    // Happens in private mode or when storage is full; the app keeps working in memory.
    console.warn('GitHealth: could not save data.', error);
  }
}

/** The full backup object: locked-in days plus every saved PR. */
export function buildBackup(lockedDays, liftData) {
  return { ...serializeLockedDays(lockedDays), prs: liftData, exportedAt: new Date().toISOString() };
}

/**
 * PRs from a backup file's text, normalized, or null if the file has none
 * (older backups only held days). Assumes the text already parsed as JSON.
 */
export function parseBackupPrs(text) {
  const data = JSON.parse(text);
  if (data?.prs == null) return null;
  const { lifts } = data.prs;
  const normalized = normalizeLiftData(data.prs);
  const known = Object.keys(normalized.lifts).filter((id) => Object.hasOwn(lifts ?? {}, id));
  if (
    !known.length ||
    known.some(
      (id) =>
        !lifts[id] ||
        typeof lifts[id] !== 'object' ||
        (lifts[id].weightKg != null && normalized.lifts[id].weightKg == null),
    )
  ) {
    throw new Error('Invalid PR data. No changes made.');
  }
  return normalized;
}

/**
 * Deletes everything GitHealth saved in this browser: locked-in days, PRs,
 * photos and the theme choice (every localStorage key starting "githealth:").
 */
export function clearAllData() {
  const keys = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (key?.startsWith('githealth:')) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
  return keys.length;
}

/** Downloads a backup file such as "githealth-backup-2026-09-15.json", PRs included. */
export function downloadBackup(lockedDays, liftData) {
  const backup = buildBackup(lockedDays, liftData);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `githealth-backup-${toDateKey(new Date())}.json`;
  link.click();

  // Give Chrome time to open the blob before releasing the download URL.
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
