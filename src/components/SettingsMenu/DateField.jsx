/**
 * DateField — a compact date picker for the PR date.
 *
 * Shows the chosen day in words ("Fri, Dec 18, 2026") with a calendar icon.
 * The native date input sits invisibly on top, so clicking or tapping opens
 * the browser's own calendar, and the keyboard works as usual. Future dates
 * can't be picked.
 *
 * @param {{ label: string, value: string, onChange: (dateKey: string) => void }} props
 */
import { useId } from 'react';
import { CalendarIcon } from '../Icons/Icons.jsx';
import { fromDateKey, isValidDateKey, toDateKey } from '../../utils/date.js';

const formatDay = (dateKey) =>
  fromDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

export default function DateField({ label, value, onChange }) {
  const id = useId();
  const today = toDateKey(new Date());

  return (
    <div className="date-field">
      <CalendarIcon className="date-field__icon" />
      <span className="date-field__text" aria-hidden="true">
        {value === today ? 'Today' : formatDay(value)}
      </span>
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <input
        id={id}
        className="date-field__input"
        type="date"
        max={today}
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          if (isValidDateKey(next) && next <= today) onChange(next);
        }}
        onClick={(event) => event.currentTarget.showPicker?.()}
      />
    </div>
  );
}
