/**
 * TodayCard — the main daily action: "Are you locked in today?"
 * One click locks in today; clicking again undoes it.
 *
 * @param {Object}     props
 * @param {Date}       props.today
 * @param {boolean}    props.isLocked       Whether today is already locked in.
 * @param {number}     props.currentStreak
 * @param {() => void} props.onToggle
 */
import { CheckIcon, FlameIcon } from '../Icons/Icons.jsx';
import { formatLongDate } from '../../utils/date.js';
import './TodayCard.css';

/** Encouraging one-liner that reflects where the user stands today. */
function getStreakMessage(isLocked, streak) {
  if (isLocked) return streak === 1 ? 'Day one. Every streak starts here.' : `${streak}-day streak. Keep it going.`;
  if (streak > 0) return `Your ${streak}-day streak is on the line.`;
  return 'Start a new streak today.';
}

export default function TodayCard({ today, isLocked, currentStreak, onToggle }) {
  const cardClassName = `card today-card${isLocked ? ' today-card--locked' : ''}`;
  const flameClassName = `today-card__flame${currentStreak > 0 ? ' today-card__flame--active' : ''}`;

  return (
    <section className={cardClassName} aria-labelledby="today-title">
      <div>
        <p className="today-card__eyebrow">Today · {formatLongDate(today)}</p>
        <h2 id="today-title" className="today-card__title">
          {isLocked ? "You're locked in today." : 'Are you locked in today?'}
        </h2>
        <p className="today-card__message">
          <FlameIcon className={flameClassName} />
          {getStreakMessage(isLocked, currentStreak)}
        </p>
      </div>

      <button
        type="button"
        className={`button button--large ${isLocked ? 'button--success' : 'button--primary'}`}
        aria-pressed={isLocked}
        title={isLocked ? 'Click to undo' : undefined}
        onClick={onToggle}
      >
        <CheckIcon width={18} height={18} />
        {isLocked ? 'Locked in' : 'Lock in today'}
      </button>
    </section>
  );
}
