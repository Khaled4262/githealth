/**
 * ContributionGraph — the GitHub-style grid of days.
 *
 * Layout: columns are weeks (oldest → newest), rows are weekdays (Sun → Sat).
 * The CSS grid flows top-to-bottom, then left-to-right, so days can be
 * rendered as one flat list in date order.
 *
 * Interaction:
 *   - Click a square to lock in / un-lock that day. Future days are not clickable.
 *   - Hover or focus a square to see a tooltip.
 *   - Keyboard: Tab into the grid, arrow keys move between days, Enter/Space toggles.
 *     Only one square is tabbable at a time ("roving tabindex"), so Tab doesn't
 *     have to walk through hundreds of buttons.
 *
 * @param {Object} props
 * @param {import('../../utils/date.js').CalendarDay[][]} props.weeks
 * @param {Set<string>} props.lockedDays
 * @param {(dateKey: string) => void} props.onToggleDay
 * @param {boolean} [props.showHint=true]      Usage hint under the graph.
 * @param {boolean} [props.showWeekdays=true]  Mon/Wed/Fri labels on the left.
 *   Each square always keeps its date for screen readers and the tooltip.
 */
import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import DayCell from './DayCell.jsx';
import { WEEKDAY_LABELS } from '../../constants.js';
import { addDays, formatLongDate, fromDateKey, getMonthLabels, toDateKey } from '../../utils/date.js';
import './ContributionGraph.css';

/** How many days each arrow key moves the focus. */
const ARROW_KEY_DAY_OFFSETS = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };

const isSelectable = (day) => day.isInRange && !day.isFuture;

export default function ContributionGraph({ weeks, lockedDays, onToggleDay, showHint = true, showWeekdays = true }) {
  const hintId = useId();
  const scrollRef = useRef(null);
  const gridRef = useRef(null);

  const [focusedKey, setFocusedKey] = useState(null);
  const [lastToggledKey, setLastToggledKey] = useState(null);
  const [tooltip, setTooltip] = useState(null); // { day, x, y } | null

  const days = useMemo(() => weeks.flat(), [weeks]);
  const monthLabels = useMemo(() => getMonthLabels(weeks), [weeks]);
  const selectableKeys = useMemo(() => new Set(days.filter(isSelectable).map((day) => day.key)), [days]);

  // The one square reachable with Tab: the last focused day, or else the most recent day.
  const tabStopKey = selectableKeys.has(focusedKey) ? focusedKey : [...selectableKeys].at(-1);

  // Show the most recent weeks first on narrow screens where the graph scrolls.
  // Re-runs when the scroll area resizes (window resize, phone rotation).
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return undefined;

    const scrollToLatest = () => {
      scroller.scrollLeft = scroller.scrollWidth;
    };
    scrollToLatest();

    const observer = new ResizeObserver(scrollToLatest);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [weeks]);

  const handleToggle = useCallback(
    (dateKey) => {
      setFocusedKey(dateKey);
      setLastToggledKey(dateKey);
      onToggleDay(dateKey);
    },
    [onToggleDay],
  );

  const showTooltip = useCallback((element, day) => {
    const rect = element.getBoundingClientRect();
    setTooltip({ day, x: rect.left + rect.width / 2, y: rect.top });
  }, []);

  const hideTooltip = useCallback(() => setTooltip(null), []);

  function handleKeyDown(event) {
    const offset = ARROW_KEY_DAY_OFFSETS[event.key];
    if (offset === undefined || !tabStopKey) return;

    event.preventDefault(); // stop the page from scrolling
    const nextKey = toDateKey(addDays(fromDateKey(tabStopKey), offset));
    if (!selectableKeys.has(nextKey)) return;

    setFocusedKey(nextKey);
    gridRef.current.querySelector(`[data-date="${nextKey}"]`)?.focus();
  }

  return (
    <div className="graph">
      <div className="graph__scroll" ref={scrollRef}>
        <div
          className={`graph__body${showWeekdays ? '' : ' graph__body--no-weekdays'}`}
          style={{ '--week-count': weeks.length }}
        >
          <div className="graph__months" aria-hidden="true">
            {monthLabels.map(({ weekIndex, label }) => (
              <span key={weekIndex} style={{ gridColumnStart: weekIndex + 1 }}>
                {label}
              </span>
            ))}
          </div>

          {showWeekdays && (
            <div className="graph__weekdays" aria-hidden="true">
              {WEEKDAY_LABELS.map((label, index) => (
                <span key={index}>{label}</span>
              ))}
            </div>
          )}

          <div
            ref={gridRef}
            className="graph__grid"
            role="group"
            aria-label="Locked-in days calendar"
            aria-describedby={showHint ? hintId : undefined}
            onKeyDown={handleKeyDown}
          >
            {days.map((day) => (
              <DayCell
                key={day.key}
                day={day}
                isLocked={lockedDays.has(day.key)}
                isTabStop={day.key === tabStopKey}
                shouldPop={day.key === lastToggledKey}
                onToggle={handleToggle}
                onShowTooltip={showTooltip}
                onHideTooltip={hideTooltip}
              />
            ))}
          </div>
        </div>
      </div>

      {showHint && (
        <p id={hintId} className="graph__hint">
          Click a square to toggle a day. Arrow keys move between days.
        </p>
      )}

      {tooltip && (
        <div className="graph-tooltip" role="tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          <strong>{lockedDays.has(tooltip.day.key) ? 'Locked in' : 'Not locked in'}</strong>
          {' · '}
          {formatLongDate(tooltip.day.date)}
          {tooltip.day.isToday && ' (today)'}
        </div>
      )}
    </div>
  );
}
