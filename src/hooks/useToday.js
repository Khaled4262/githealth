/**
 * useToday — today's date (local midnight) that stays correct if the app is
 * left open overnight. It refreshes at midnight and whenever the tab becomes
 * visible again (timers can be paused while a laptop sleeps).
 */
import { useEffect, useMemo, useState } from 'react';
import { addDays, fromDateKey, startOfDay, toDateKey } from '../utils/date.js';

export function useToday() {
  const [todayKey, setTodayKey] = useState(() => toDateKey(new Date()));

  useEffect(() => {
    const refresh = () => setTodayKey(toDateKey(new Date()));

    const now = new Date();
    const msUntilMidnight = addDays(startOfDay(now), 1) - now + 1000; // +1s safety margin
    const timer = setTimeout(refresh, msUntilMidnight);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [todayKey]);

  // Return a stable Date object that only changes when the day changes.
  return useMemo(() => fromDateKey(todayKey), [todayKey]);
}
