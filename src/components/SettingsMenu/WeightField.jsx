/**
 * WeightField — number input for a weight, typed in the current unit and
 * reported back in kilograms. Remounts when the unit changes (key={unit}) so
 * the shown number converts.
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {number | null} props.weightKg
 * @param {'kg' | 'lb'} props.unit
 * @param {(weightKg: number | null) => void} props.onChange
 */
import { useId } from 'react';
import { fromDisplayWeight, toDisplayWeight } from '../../utils/lifts.js';

export default function WeightField({ label, weightKg, unit, onChange }) {
  const id = useId();

  return (
    <div className="weight-field">
      <label htmlFor={id} className="visually-hidden">
        {label} in {unit === 'lb' ? 'pounds' : 'kilograms'}
      </label>
      <input
        key={unit}
        id={id}
        className="weight-field__input"
        type="number"
        inputMode="decimal"
        min="0"
        step="0.5"
        placeholder="0"
        defaultValue={toDisplayWeight(weightKg, unit) ?? ''}
        onChange={(event) => onChange(fromDisplayWeight(event.target.value, unit))}
      />
      <span className="weight-field__unit" aria-hidden="true">
        {unit}
      </span>
    </div>
  );
}
