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

/** Short month names used for the labels above the graph. */
export const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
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

/** localStorage key holding app preferences (runner placement, weather city, tutorial). */
export const PREFERENCES_STORAGE_KEY = 'githealth:preferences';

/** localStorage key holding the last weather reading, so reloads don't refetch it. */
export const WEATHER_STORAGE_KEY = 'githealth:weather';

/**
 * Opening the app with this hash (the popup's "Set your city" link does) opens
 * Settings with the city box focused.
 */
export const WEATHER_SETTINGS_HASH = '#weather';

/** The app reloads at this hash right after "Hold to delete", to confirm the wipe. */
export const DELETED_HASH = '#deleted';

/** Bump to show a revised Getting started tour once to people who saw an older one. */
export const TUTORIAL_VERSION = 2;
