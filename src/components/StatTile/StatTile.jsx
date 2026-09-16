/**
 * StatTile — one number with a label and a short hint.
 *
 * @param {Object} props
 * @param {string} props.label  e.g. "Current streak"
 * @param {number} props.value
 * @param {string} props.unit   e.g. "days"
 * @param {string} props.hint   e.g. "in a row"
 */
import './StatTile.css';

export default function StatTile({ label, value, unit, hint }) {
  return (
    <div className="card stat-tile">
      <p className="stat-tile__label">{label}</p>
      <p className="stat-tile__value">
        {value}
        <span className="stat-tile__unit">{unit}</span>
      </p>
      <p className="stat-tile__hint">{hint}</p>
    </div>
  );
}
