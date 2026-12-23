/**
 * useSharedStorage — state backed by one localStorage key, kept in step across
 * pages of the same site (the extension's popup and tracker, or two tabs).
 *
 * Updates are saved at once. When another page changes the key (or clears
 * storage, as Hold to delete does) the browser's "storage" event reloads it
 * here, without writing it back.
 *
 * @param {string} key  The localStorage key to watch.
 * @param {() => any} load  Reads and validates the saved value (must be stable).
 * @param {(value: any) => void} save  Writes a value (must be stable).
 * @returns {[any, (change: any | ((current: any) => any)) => void]}
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export function useSharedStorage(key, load, save) {
  const [value, setValue] = useState(load);
  const current = useRef(value);

  useEffect(() => {
    function refresh(event) {
      if (event && event.key !== null && event.key !== key) return;
      current.current = load();
      setValue(current.current);
    }
    window.addEventListener('storage', refresh);
    refresh();
    return () => window.removeEventListener('storage', refresh);
  }, [key, load]);

  const update = useCallback(
    (change) => {
      const next = typeof change === 'function' ? change(current.current) : change;
      save(next);
      current.current = next;
      setValue(next);
    },
    [save],
  );

  return [value, update];
}
