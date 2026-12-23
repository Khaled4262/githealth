import { useCallback, useEffect, useRef, useState } from 'react';

/** Save local edits immediately. Other extension pages receive them without writing them back. */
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

  const update = useCallback((change) => {
    const next = typeof change === 'function' ? change(current.current) : change;
    save(next);
    current.current = next;
    setValue(next);
  }, [save]);

  return [value, update];
}
