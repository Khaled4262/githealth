/**
 * Safe JSON reads and writes to localStorage.
 *
 * localStorage can throw (private mode, storage full, blocked by the browser)
 * and saved text can be broken, so every access goes through here. Callers
 * still validate what they read; this only guarantees no exceptions.
 */

/** The parsed value saved under `key`, or `fallback` if there is none or it can't be read. */
export function readJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Saves `value` as JSON. Returns false if it couldn't be saved (e.g. storage full). */
export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Removes `key`, ignoring errors. */
export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing to remove, or storage unavailable.
  }
}
