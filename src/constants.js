/**
 * App-wide constants. Keeping them in one place makes it easy to rename
 * storage keys or tweak labels without hunting through components.
 */

/** localStorage key holding the list of locked-in days. */
export const STORAGE_KEY = 'githealth:locked-days';

/** localStorage key holding the user's chosen theme ("light" | "dark"). */
export const THEME_STORAGE_KEY = 'githealth:theme';

/** Bump this if the saved/exported data shape ever changes. */
export const DATA_VERSION = 1;

/** Range id for the rolling "last 12 months" view (other ids are years, e.g. "2026"). */
export const RANGE_LAST_YEAR = 'last-year';

/** Short month names used for the labels above the graph. */
export const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Labels for the 7 rows of the graph (Sunday first, like GitHub).
 * Only every other day is labeled to keep the column uncluttered.
 */
export const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

/** Month labels closer together than this (in weeks) would overlap, so the earlier one is hidden. */
export const MIN_WEEKS_BETWEEN_MONTH_LABELS = 2;

/** localStorage key holding lift PRs, bodyweight and the kg/lb choice. */
export const LIFTS_STORAGE_KEY = 'githealth:lifts';

/** localStorage key holding the user's own photos for the lion panel. */
export const PHOTOS_STORAGE_KEY = 'githealth:photos';
