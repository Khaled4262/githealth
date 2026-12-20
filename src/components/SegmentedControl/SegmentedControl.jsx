/**
 * SegmentedControl — a pill of options with a sliding thumb under the chosen one.
 * Keyboard: it is a radio group; Tab lands on the chosen option, ←/→ change it.
 *
 * @param {Object} props
 * @param {string} props.label  Name of the group for screen readers.
 * @param {{ value: string, label: string }[]} props.options
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 */
import { useRef } from 'react';
import './SegmentedControl.css';

export default function SegmentedControl({ label, options, value, onChange }) {
  const rootRef = useRef(null);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  function handleKeyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = options[(activeIndex + step + options.length) % options.length];
    onChange(next.value);
    rootRef.current.querySelector(`[data-value="${next.value}"]`)?.focus();
  }

  return (
    <div
      ref={rootRef}
      className="segmented"
      role="radiogroup"
      aria-label={label}
      style={{ '--count': options.length, '--active': activeIndex }}
      onKeyDown={handleKeyDown}
    >
      <span className="segmented__thumb" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          tabIndex={option.value === value ? 0 : -1}
          data-value={option.value}
          className="segmented__option"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
