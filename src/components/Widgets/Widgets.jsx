/**
 * The dashboard widgets that sit beside the lion. Each is a StatTile with its
 * own content; all numbers come from props (see utils/stats.js).
 */
import Odometer from '../Odometer/Odometer.jsx';
import StatTile from '../StatTile/StatTile.jsx';
import { FlameIcon } from '../Icons/Icons.jsx';
import { formatLongDate } from '../../utils/date.js';
import { pluralize } from '../../utils/text.js';
import './Widgets.css';

const percent = (part, whole) => (whole > 0 ? Math.min(100, Math.round((part / whole) * 100)) : 0);

function getStreakHint(current, longest) {
  if (longest === 0) return 'Lock in today to start one.';
  if (current >= longest) return 'You are at your personal best.';
  return `${pluralize(longest - current + 1, 'more day')} sets a new best.`;
}

/** Current and longest streak together, with a bar showing how close you are to your best. */
export function StreakWidget({ currentStreak, longestStreak }) {
  const flameClass = `streak-widget__flame${currentStreak > 0 ? ' streak-widget__flame--active' : ''}`;

  return (
    <StatTile label="Streak" aside={<FlameIcon width={18} height={18} className={flameClass} />}>
      <div className="streak-widget__row">
        <div>
          <p className="stat-tile__value">
            <Odometer value={currentStreak} />
            <span className="stat-tile__unit">{currentStreak === 1 ? 'day' : 'days'}</span>
          </p>
          <p className="stat-tile__hint">current</p>
        </div>
        <div className="streak-widget__best">
          <p className="streak-widget__best-value">
            <Odometer value={longestStreak} />
          </p>
          <p className="stat-tile__hint">longest</p>
        </div>
      </div>
      <div
        className="stat-tile__bar"
        role="progressbar"
        aria-label="Current streak compared with your longest"
        aria-valuemin={0}
        aria-valuemax={Math.max(longestStreak, 1)}
        aria-valuenow={currentStreak}
      >
        <div className="stat-tile__bar-fill" style={{ width: `${percent(currentStreak, longestStreak)}%` }} />
      </div>
      <p className="stat-tile__hint">
        {getStreakHint(currentStreak, longestStreak)}
      </p>
    </StatTile>
  );
}

/** The last seven days as a row of dots, today last. */
export function WeekWidget({ days, lockedCount }) {
  return (
    <StatTile label="Last 7 days">
      <p className="stat-tile__value">
        <Odometer value={lockedCount} />
        <span className="stat-tile__unit">of 7</span>
      </p>
      <ol className="week-widget__days">
        {days.map((day) => (
          <li
            key={day.key}
            className={`week-widget__day${day.isLocked ? ' week-widget__day--locked' : ''}${day.isToday ? ' week-widget__day--today' : ''}`}
          >
            <span className="week-widget__dot" />
            <span className="week-widget__name" aria-hidden="true">
              {day.date.toLocaleDateString(undefined, { weekday: 'narrow' })}
            </span>
            <span className="visually-hidden">
              {formatLongDate(day.date)}: {day.isLocked ? 'locked in' : 'not locked in'}
            </span>
          </li>
        ))}
      </ol>
    </StatTile>
  );
}

const RING_RADIUS = 26;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** Share of the last 365 days locked in, as a ring that draws itself, plus the all-time total. */
export function ConsistencyWidget({ consistency, totalLocked }) {
  return (
    <StatTile label="Consistency">
      <div className="consistency-widget__row">
        <svg className="consistency-widget__ring" viewBox="0 0 64 64" aria-hidden="true">
          <circle className="consistency-widget__track" cx="32" cy="32" r={RING_RADIUS} />
          <circle
            className="consistency-widget__arc"
            cx="32"
            cy="32"
            r={RING_RADIUS}
            style={{
              strokeDasharray: `${RING_LENGTH}px`,
              '--ring-offset': `${RING_LENGTH * (1 - consistency / 100)}px`,
              '--ring-length': `${RING_LENGTH}px`,
            }}
          />
        </svg>
        <div>
          <p className="stat-tile__value">
            <Odometer value={consistency} />
            <span className="stat-tile__unit">%</span>
          </p>
          <p className="stat-tile__hint">of the last year</p>
        </div>
      </div>
      <p className="stat-tile__hint">{pluralize(totalLocked, 'locked-in day')} all time</p>
    </StatTile>
  );
}
