/**
 * RangeSelect — dropdown to pick which period the graph shows.
 *
 * @param {Object} props
 * @param {string} props.value
 * @param {{ value: string, label: string }[]} props.options
 * @param {(value: string) => void} props.onChange
 */
import { useId } from 'react';
import { ChevronDownIcon } from '../Icons/Icons.jsx';
import './RangeSelect.css';

export default function RangeSelect({ value, options, onChange }) {
  const selectId = useId();

  return (
    <div className="range-select">
      <label htmlFor={selectId} className="visually-hidden">
        Time range
      </label>
      <select
        id={selectId}
        className="range-select__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="range-select__icon" />
    </div>
  );
}
