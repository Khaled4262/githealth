/**
 * DateField — the PR date: a button showing the day ("Today" or "Fri, Dec 18,
 * 2026") that opens a small calendar drawn in the app's own style (rounded
 * squares, accent outline and glow), instead of the browser's native picker.
 *
 * - ‹ / › change the month; "Today" jumps back to today.
 * - Future days can't be picked.
 * - Keyboard: arrow keys move between days, Enter or Space picks one,
 *   Escape closes and returns focus to the button.
 *
 * @param {{ label: string, value: string, onChange: (dateKey: string) => void }} props
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { CalendarIcon, ChevronDownIcon } from '../Icons/Icons.jsx';
import { addDays, fromDateKey, startOfWeek, toDateKey } from '../../utils/date.js';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const ARROW_OFFSETS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const PICKER_WIDTH_PX = 280; // matches .date-picker in SettingsMenu.css
const GAP_PX = 8;

const formatDay = (dateKey) =>
  fromDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

/** Six weeks of days covering `month` (a Date on its 1st), Sunday first. */
function monthGrid(month) {
  const first = startOfWeek(month);
  return Array.from({ length: 42 }, (_, index) => addDays(first, index));
}

export default function DateField({ label, value, onChange }) {
  const popoverId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const gridRef = useRef(null);
  const todayKey = toDateKey(new Date());

  const [isOpen, setIsOpen] = useState(false);
  const [focusKey, setFocusKey] = useState(value);
  const focusDate = fromDateKey(focusKey);
  const month = new Date(focusDate.getFullYear(), focusDate.getMonth(), 1);
  const isCurrentMonth = toDateKey(month).slice(0, 7) === todayKey.slice(0, 7);

  function open() {
    setFocusKey(value);
    setIsOpen(true);
  }

  function close({ returnFocus = true } = {}) {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function pick(dateKey) {
    if (dateKey > todayKey) return;
    onChange(dateKey);
    close();
  }

  function moveMonth(step) {
    const target = new Date(month.getFullYear(), month.getMonth() + step, 1);
    const key = toDateKey(target);
    if (key > todayKey) return;
    // Keep the same day of the month where possible, never past today.
    const day = Math.min(
      focusDate.getDate(),
      new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate(),
    );
    const next = toDateKey(new Date(target.getFullYear(), target.getMonth(), day));
    setFocusKey(next > todayKey ? todayKey : next);
  }

  // Close on outside click and Escape while open.
  useEffect(() => {
    if (!isOpen) return undefined;
    function handlePointerDown(event) {
      if (!rootRef.current.contains(event.target)) close({ returnFocus: false });
    }
    function handleKeyDown(event) {
      if (event.key !== 'Escape') return;
      event.stopPropagation(); // don't also close the settings panel
      close();
    }
    document.addEventListener('pointerdown', handlePointerDown);
    rootRef.current.addEventListener('keydown', handleKeyDown);
    const root = rootRef.current;
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      root.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Keep keyboard focus on the focused day as it moves.
  useEffect(() => {
    if (isOpen) gridRef.current?.querySelector(`[data-date="${focusKey}"]`)?.focus({ preventScroll: true });
  }, [isOpen, focusKey]);

  // The calendar floats over everything (fixed position), placed under the
  // button, or above it when there isn't room below. It follows the button
  // while the settings panel scrolls or the window resizes.
  const [position, setPosition] = useState(null); // { top, left } in px
  useLayoutEffect(() => {
    if (!isOpen) {
      setPosition(null);
      return undefined;
    }
    const place = () => {
      const button = buttonRef.current.getBoundingClientRect();
      const height = rootRef.current.querySelector('.date-picker')?.offsetHeight ?? 0;
      const below = button.bottom + GAP_PX;
      const fitsBelow = below + height <= window.innerHeight;
      const top = !fitsBelow && button.top - GAP_PX - height > 0 ? button.top - GAP_PX - height : below;
      const left = Math.max(
        GAP_PX,
        Math.min(button.right - PICKER_WIDTH_PX, window.innerWidth - PICKER_WIDTH_PX - GAP_PX),
      );
      setPosition({ top, left });
    };
    place();
    window.addEventListener('resize', place);
    document.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      document.removeEventListener('scroll', place, true);
    };
  }, [isOpen]);

  function handleGridKeyDown(event) {
    const offset = ARROW_OFFSETS[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    const next = toDateKey(addDays(focusDate, offset));
    if (next <= todayKey) setFocusKey(next);
  }

  return (
    <div className="date-field" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="date-field__button"
        aria-label={`${label}: ${formatDay(value)}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={() => (isOpen ? close() : open())}
      >
        <CalendarIcon className="date-field__icon" />
        <span className="date-field__text">{value === todayKey ? 'Today' : formatDay(value)}</span>
      </button>

      {isOpen && (
        <div
          id={popoverId}
          className={`date-picker${position ? '' : ' date-picker--measuring'}`}
          role="dialog"
          aria-label={`Choose ${label.toLowerCase()}`}
          style={position ?? undefined}
        >
          <div className="date-picker__header">
            <button
              type="button"
              className="date-picker__nav date-picker__nav--previous"
              aria-label="Previous month"
              onClick={() => moveMonth(-1)}
            >
              <ChevronDownIcon />
            </button>
            <p className="date-picker__month" aria-live="polite">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            <button
              type="button"
              className="date-picker__nav date-picker__nav--next"
              aria-label="Next month"
              disabled={isCurrentMonth}
              onClick={() => moveMonth(1)}
            >
              <ChevronDownIcon />
            </button>
          </div>

          <div className="date-picker__weekdays" aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div ref={gridRef} className="date-picker__grid" role="grid" onKeyDown={handleGridKeyDown}>
            {monthGrid(month).map((date) => {
              const key = toDateKey(date);
              const classes = [
                'date-picker__day',
                date.getMonth() !== month.getMonth() && 'date-picker__day--outside',
                key === todayKey && 'date-picker__day--today',
                key === value && 'date-picker__day--selected',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={key}
                  type="button"
                  role="gridcell"
                  data-date={key}
                  className={classes}
                  tabIndex={key === focusKey ? 0 : -1}
                  disabled={key > todayKey}
                  aria-selected={key === value}
                  aria-label={formatDay(key)}
                  onClick={() => pick(key)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="date-picker__footer">
            <button type="button" className="button date-picker__today" onClick={() => pick(todayKey)}>
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
