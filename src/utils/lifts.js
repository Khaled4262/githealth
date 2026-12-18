/**
 * Lift personal records.
 *
 * Weights are always stored in kilograms; the chosen unit only changes how
 * they are shown and typed, so switching kg ⇄ lb never loses precision.
 * Each PR keeps the bodyweight measured for it and the date it was saved.
 *
 * Saved shape (localStorage "githealth:lifts", and "prs" in backup files):
 *   {
 *     unit: 'kg' | 'lb',
 *     lifts: { bench: Lift, deadlift: Lift }
 *   }
 *   Lift = { weightKg, bodyweightKg, sets, reps, date }
 *          weightKg / bodyweightKg: number | null, date: "YYYY-MM-DD" | null
 */
import { LIFTS_STORAGE_KEY } from '../constants.js';
import { isValidDateKey } from './date.js';

export const KG_PER_LB = 0.45359237;

/** The lifts shown on the PR cube, in face order. */
export const LIFT_TYPES = [
  { id: 'bench', name: 'Bench press', label: 'Bench Press PR' },
  { id: 'deadlift', name: 'Deadlift', label: 'Deadlift PR' },
];

export const MIN_COUNT = 1;
export const MAX_COUNT = 99;

export const emptyLift = () => ({ weightKg: null, bodyweightKg: null, sets: 1, reps: 1, date: null });

export function defaultLiftData() {
  return { unit: 'kg', lifts: { bench: emptyLift(), deadlift: emptyLift() } };
}

export const clampCount = (value) =>
  Number.isFinite(value) ? Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(value))) : MIN_COUNT;

const cleanWeight = (value) => (Number.isFinite(value) && value > 0 ? value : null);

/**
 * Turns anything read from storage or a backup into valid lift data, filling
 * gaps with defaults. Older data kept one shared bodyweight; it is copied onto
 * each PR that has none.
 */
export function normalizeLiftData(raw) {
  const data = defaultLiftData();
  if (!raw || typeof raw !== 'object') return data;

  if (raw.unit === 'lb') data.unit = 'lb';

  for (const { id } of LIFT_TYPES) {
    const lift = raw.lifts?.[id];
    if (!lift) continue;
    data.lifts[id] = {
      weightKg: cleanWeight(lift.weightKg),
      bodyweightKg: cleanWeight(lift.bodyweightKg ?? raw.bodyweightKg),
      sets: clampCount(lift.sets),
      reps: clampCount(lift.reps),
      date: isValidDateKey(lift.date) ? lift.date : null,
    };
  }
  return data;
}

export function loadLiftData() {
  try {
    const raw = localStorage.getItem(LIFTS_STORAGE_KEY);
    return normalizeLiftData(raw ? JSON.parse(raw) : null);
  } catch {
    return defaultLiftData();
  }
}

export function saveLiftData(data) {
  try {
    localStorage.setItem(LIFTS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable: the values still work for this visit.
  }
}

/** Kilograms → number in the chosen unit, rounded to one decimal. Null stays null. */
export function toDisplayWeight(weightKg, unit) {
  if (weightKg == null) return null;
  const value = unit === 'lb' ? weightKg / KG_PER_LB : weightKg;
  return Math.round(value * 10) / 10;
}

/** Number typed in the chosen unit → kilograms. Empty or invalid input gives null. */
export function fromDisplayWeight(value, unit) {
  const number = typeof value === 'number' ? value : Number.parseFloat(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return unit === 'lb' ? number * KG_PER_LB : number;
}

/** Lifted weight as a multiple of bodyweight, e.g. 1.5. Null when either is missing. */
export function bodyweightRatio(weightKg, bodyweightKg) {
  if (!weightKg || !bodyweightKg) return null;
  return Math.round((weightKg / bodyweightKg) * 100) / 100;
}
