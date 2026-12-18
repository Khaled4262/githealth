/**
 * LockSquare — an empty square you press and hold to lock in today. It fills
 * from the bottom while held; once full, today counts. Holding a full square
 * drains it and undoes today. No icon, just the fill.
 *
 * Keyboard and screen readers: Enter or Space toggles at once (see useHold).
 *
 * @param {{ isLocked: boolean, onToggle: () => void, className?: string }} props
 */
import { useHold } from '../../hooks/useHold.js';
import './LockSquare.css';

export default function LockSquare({ isLocked, onToggle, className = '' }) {
  const { isHolding, handlers, style } = useHold(onToggle);
  const label = isLocked ? 'Locked in today. Hold to undo.' : 'Hold to lock in today';

  const classes = [
    'lock-square',
    isLocked && 'lock-square--locked',
    isHolding && 'lock-square--holding',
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
      {...handlers}
    >
      <span className="lock-square__fill" aria-hidden="true" />
    </button>
  );
}
