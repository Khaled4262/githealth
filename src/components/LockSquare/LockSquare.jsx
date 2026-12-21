/**
 * LockSquare — an empty square you press and hold to lock in today. It fills
 * from the bottom while held; once full, today counts. Clicking a full square
 * undoes today straight away: it empties instantly, with no animation.
 * No icon, just the fill.
 *
 * The moment it locks in, the square answers: it pops, a light sweeps across
 * the fill and a ring bursts outward (just the ring with reduced motion), and
 * phones give a short buzz. Nothing plays on page load or on undo.
 *
 * Keyboard and screen readers: Enter or Space toggles at once (see useHold).
 *
 * @param {{ isLocked: boolean, onToggle: () => void, className?: string }} props
 */
import { useEffect, useRef, useState } from 'react';
import { useHold } from '../../hooks/useHold.js';
import './LockSquare.css';

/** How long the lock-in celebration runs (matches the animations in LockSquare.css). */
const CELEBRATE_MS = 700;
/** A short buzz on phones that support it. */
const BUZZ_MS = 20;

export default function LockSquare({ isLocked, onToggle, className = '' }) {
  const { isHolding, handlers, style } = useHold(onToggle);
  const label = isLocked ? 'Locked in today. Click to undo.' : 'Hold to lock in today';
  // Was the square already locked when this press began? The click that ends a
  // successful hold must not immediately undo it.
  const pressStartedLocked = useRef(false);

  // Celebrate only the change from open to locked, not the first render.
  const [justLocked, setJustLocked] = useState(false);
  const wasLocked = useRef(isLocked);
  useEffect(() => {
    if (isLocked && !wasLocked.current) {
      setJustLocked(true);
      navigator.vibrate?.(BUZZ_MS);
      const timer = setTimeout(() => setJustLocked(false), CELEBRATE_MS);
      wasLocked.current = isLocked;
      return () => clearTimeout(timer);
    }
    wasLocked.current = isLocked;
    if (!isLocked) setJustLocked(false);
    return undefined;
  }, [isLocked]);

  // Locking in takes a hold; undoing is a plain click.
  const buttonHandlers = isLocked
    ? {
        onPointerDown: () => {
          pressStartedLocked.current = true;
        },
        onClick: (event) => {
          const fromKeyboard = event.detail === 0;
          if (fromKeyboard || pressStartedLocked.current) onToggle();
          pressStartedLocked.current = false;
        },
      }
    : {
        ...handlers,
        onPointerDown: (event) => {
          pressStartedLocked.current = false;
          handlers.onPointerDown(event);
        },
      };

  const classes = [
    'lock-square',
    isLocked && 'lock-square--locked',
    !isLocked && isHolding && 'lock-square--holding',
    justLocked && 'lock-square--just-locked',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      style={style}
      aria-label={label}
      aria-pressed={isLocked}
      title={label}
      {...buttonHandlers}
    >
      <span className="lock-square__fill" aria-hidden="true" />
    </button>
  );
}
