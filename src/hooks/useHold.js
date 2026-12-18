/**
 * useHold — press-and-hold to confirm (about 0.8s), shared by every hold control.
 *
 * Returns pointer/click handlers to spread on a <button>, and `isHolding` for
 * styling the fill. Letting go early cancels. A click that doesn't come from a
 * pointer press (Enter, Space, a screen reader's "activate") confirms at once,
 * since keyboard and assistive-tech users can't easily "hold".
 *
 * @param {() => void} onConfirm
 * @param {number} [holdMs=800]
 */
import { useEffect, useRef, useState } from 'react';

export function useHold(onConfirm, holdMs = 800) {
  const timerRef = useRef(null);
  const [isHolding, setIsHolding] = useState(false);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function cancel() {
    clearTimeout(timerRef.current);
    setIsHolding(false);
  }

  const handlers = {
    onPointerDown(event) {
      if (event.button !== 0) return;
      setIsHolding(true);
      timerRef.current = setTimeout(() => {
        setIsHolding(false);
        onConfirm();
      }, holdMs);
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu(event) {
      event.preventDefault();
    },
    onClick(event) {
      // detail === 0 means the click came from the keyboard or assistive tech, not a pointer.
      if (event.detail === 0) onConfirm();
    },
  };

  return { isHolding, handlers, style: { '--hold-ms': `${holdMs}ms` } };
}
