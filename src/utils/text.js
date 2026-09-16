/**
 * Small text helpers.
 */

/** pluralize(1, 'day') → "1 day", pluralize(3, 'day') → "3 days" */
export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
