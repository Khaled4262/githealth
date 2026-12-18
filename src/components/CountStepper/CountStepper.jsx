/**
 * CountStepper — minus and plus joined into one control, for set and rep counts.
 *
 * It is a single focusable spin button: click its left half to subtract and its
 * right half to add, or use the arrow keys (↑/→ add, ↓/← subtract) and
 * Home/End for the limits.
 *
 * @param {Object} props
 * @param {string} props.label     e.g. "Bench press sets"
 * @param {number} props.value
 * @param {(value: number) => void} props.onChange
 * @param {number} [props.min=1]
 * @param {number} [props.max=99]
 */
import { MinusIcon, PlusIcon } from '../Icons/Icons.jsx';
import './CountStepper.css';

export default function CountStepper({ label, value, onChange, min = 1, max = 99 }) {
  const set = (next) => onChange(Math.min(max, Math.max(min, next)));

  function handlePointerDown(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    set(value + (event.clientX < rect.left + rect.width / 2 ? -1 : 1));
  }

  function handleKeyDown(event) {
    const steps = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };
    if (event.key in steps) set(value + steps[event.key]);
    else if (event.key === 'Home') set(min);
    else if (event.key === 'End') set(max);
    else return;
    event.preventDefault();
  }

  return (
    <div
      className="count-stepper"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <span
        className={`count-stepper__half${value <= min ? ' count-stepper__half--off' : ''}`}
        aria-hidden="true"
      >
        <MinusIcon />
      </span>
      <span className="count-stepper__value">{value}</span>
      <span
        className={`count-stepper__half${value >= max ? ' count-stepper__half--off' : ''}`}
        aria-hidden="true"
      >
        <PlusIcon />
      </span>
    </div>
  );
}
