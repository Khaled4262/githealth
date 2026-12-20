/**
 * LockSquare — an empty square you press and hold to lock in today. It fills
 * from the bottom while held; once full, today counts. Clicking a full square
 * undoes today straight away: it empties instantly, with no animation.
 * No icon, just the fill.
 *
 * Keyboard and screen readers: Enter or Space toggles at once (see useHold).
 *
 * @param {{ isLocked: boolean, onToggle: () => void, className?: string }} props
 */
import { useRef } from 'react';
import { useHold } from '../../hooks/useHold.js';
import './LockSquare.css';

export default function LockSquare({ isLocked, onToggle, className = '' }) {
  const { isHolding, handlers, style } = useHold(onToggle);
  const label = isLocked ? 'Locked in today. Click to undo.' : 'Hold to lock in today';
  // Was the square already locked when this press began? The click that ends a
  // successful hold must not immediately undo it.
  const pressStartedLocked = useRef(false);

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
