/**
 * The dashboard widgets that sit beside the lion. Each is a StatTile with its
 * own content; all numbers come from props (see utils/stats.js).
 */
import Cube from '../Cube/Cube.jsx';
import Odometer from '../Odometer/Odometer.jsx';
import StatTile from '../StatTile/StatTile.jsx';
import { FlameIcon } from '../Icons/Icons.jsx';
import { formatLongDate, formatShortDate } from '../../utils/date.js';
import { pluralize } from '../../utils/text.js';
import './Widgets.css';

/** Date range of a streak, with the year only when it isn't this year (or spans two years). */
function formatStreakRange(start, end) {
  const thisYear = String(new Date().getFullYear());
  const showYear = start.slice(0, 4) !== end.slice(0, 4) || end.slice(0, 4) !== thisYear;
  return {
    from: formatShortDate(start, { withYear: showYear }),
    to: formatShortDate(end, { withYear: showYear }),
  };
}

/** Front face: the longest streak number. */
function StreakFace({ length, className, ...rest }) {
  const flameClass = `streak-widget__flame${length > 0 ? ' streak-widget__flame--active' : ''}`;
  return (
    <StatTile
      label="Longest streak"
      aside={<FlameIcon width={18} height={18} className={flameClass} />}
      className={className}
      {...rest}
    >
      <p className="stat-tile__value streak-widget__value">
        <Odometer value={length} />
        <span className="stat-tile__unit">{length === 1 ? 'day' : 'days'}</span>
      </p>
    </StatTile>
  );
}

/** Side face: when the longest streak started and ended, on a small timeline. */
function StreakDatesFace({ length, start, end, className, ...rest }) {
  if (length === 0) {
    return (
      <StatTile label="Streak dates" className={className} {...rest}>
        <p className="stat-tile__hint">Lock in today to start one.</p>
      </StatTile>
    );
  }
  const { from, to } = formatStreakRange(start, end);
  return (
    <StatTile label="Streak dates" className={className} {...rest}>
      <p className="streak-widget__range">
        {length === 1 ? (
          from
        ) : (
          <>
            {from} <span aria-label="to">→</span> {to}
          </>
        )}
      </p>
      <div className="streak-widget__timeline" aria-hidden="true">
        <span className="streak-widget__marker" />
        <span className="streak-widget__line" />
        <span className="streak-widget__marker" />
      </div>
      <p className="stat-tile__hint">{pluralize(length, 'day')} in a row</p>
    </StatTile>
  );
}

/**
 * The longest streak, as a cube: the number on the front; double-click (or
 * double-tap) to turn it side to side to the dates it ran.
 *
 * @param {{ streak: ReturnType<typeof import('../../utils/stats.js').getLongestStreak> }} props
 */
export function StreakWidget({ streak }) {
  return (
    <Cube
      labels={['Longest streak', 'Streak dates']}
      faces={[
        <StreakFace key="number" length={streak.length} />,
        <StreakDatesFace key="dates" {...streak} />,
      ]}
    />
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
