/**
 * Unbiased random numbers from the browser's cryptographic generator
 * (crypto.getRandomValues), rather than Math.random. Rejection sampling
 * removes the small bias a plain `% max` would add.
 */

const RANGE = 2 ** 32;

/** A random whole number from 0 up to (not including) `max`. */
export function randomInt(max) {
  if (!Number.isInteger(max) || max <= 0 || max > RANGE) throw new RangeError('max must be 1…2^32');
  const limit = RANGE - (RANGE % max); // largest multiple of max that fits
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

/** A random item of `items` that isn't `previous` (unless it's the only one). */
export function pickDifferent(items, previous) {
  const options = items.length > 1 ? items.filter((item) => item !== previous) : items;
  return options[randomInt(options.length)];
}
