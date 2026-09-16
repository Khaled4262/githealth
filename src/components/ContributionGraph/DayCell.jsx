/**
 * DayCell — one rounded square in the graph.
 *
 * Renders one of three things:
 *   - an invisible placeholder (padding day outside the selected range),
 *   - a faint outline (future day — can't be locked in yet),
 *   - a toggle button (past or present day).
 *
 * Wrapped in React.memo: when one day is toggled, only that square re-renders
 * instead of all ~370, because the other squares receive identical props.
 *
 * @param {Object}  props
 * @param {import('../../utils/date.js').CalendarDay} props.day
 * @param {boolean} props.isLocked
 * @param {boolean} props.isTabStop     True for the single square reachable with Tab.
 * @param {boolean} props.shouldPop     True right after this day was clicked (plays the pop animation).
 * @param {(dateKey: string) => void} props.onToggle
 * @param {(element: HTMLElement, day: Object) => void} props.onShowTooltip
 * @param {() => void} props.onHideTooltip
 */
import { memo } from 'react';
import { formatLongDate } from '../../utils/date.js';

function DayCell({ day, isLocked, isTabStop, shouldPop, onToggle, onShowTooltip, onHideTooltip }) {
  if (!day.isInRange) {
    return <span className="day-cell day-cell--placeholder" aria-hidden="true" />;
  }

  if (day.isFuture) {
    return <span className="day-cell day-cell--future" aria-hidden="true" />;
  }

  const className = [
    'day-cell',
    'day-cell--interactive',
    isLocked && 'day-cell--locked',
    isLocked && shouldPop && 'day-cell--pop',
    day.isToday && 'day-cell--today',
  ]
    .filter(Boolean)
    .join(' ');

  const handleShowTooltip = (event) => onShowTooltip(event.currentTarget, day);

  return (
    <button
      type="button"
      className={className}
      data-date={day.key}
      tabIndex={isTabStop ? 0 : -1}
      aria-pressed={isLocked}
      aria-label={`${formatLongDate(day.date)}${day.isToday ? ', today' : ''}`}
      onClick={() => onToggle(day.key)}
      onMouseEnter={handleShowTooltip}
      onFocus={handleShowTooltip}
      onMouseLeave={onHideTooltip}
      onBlur={onHideTooltip}
    />
  );
}

export default memo(DayCell);
