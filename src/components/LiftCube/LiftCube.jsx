/**
 * LiftCube — a widget shaped like a cube. The front face shows the bench press
 * PR; double-click (or double-tap) turns the cube to its side face, the
 * deadlift PR, and again to turn back.
 *
 * Read-only: PRs are edited in Settings. Keyboard users get a "Turn" button
 * that only appears when focused.
 *
 * @param {Object} props
 * @param {ReturnType<typeof import('../../utils/lifts.js').defaultLiftData>} props.liftData
 */
import { useState } from 'react';
import { RotateIcon } from '../Icons/Icons.jsx';
import { fromDateKey } from '../../utils/date.js';
import { LIFT_TYPES, bodyweightRatio, toDisplayWeight } from '../../utils/lifts.js';
import '../StatTile/StatTile.css';
import './LiftCube.css';

const formatPrDate = (dateKey) =>
  fromDateKey(dateKey).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

function LiftFace({ label, lift, unit, className, isHidden }) {
  const weight = toDisplayWeight(lift.weightKg, unit);
  const ratio = bodyweightRatio(lift.weightKg, lift.bodyweightKg);

  return (
    <section
      className={`card stat-tile lift-cube__face ${className}`}
      aria-label={label}
      aria-hidden={isHidden}
    >
      <div className="stat-tile__top">
        <h2 className="stat-tile__label">{label}</h2>
        {lift.date && <span className="lift-cube__date">{formatPrDate(lift.date)}</span>}
      </div>
      <div className="stat-tile__body">
        {weight === null ? (
          <>
            <p className="stat-tile__value">
              –<span className="stat-tile__unit">{unit}</span>
            </p>
            <p className="stat-tile__hint">Add your PR in Settings.</p>
          </>
        ) : (
          <>
            <p className="stat-tile__value">
              {weight}
              <span className="stat-tile__unit">{unit}</span>
            </p>
            <p className="lift-cube__volume">
              {lift.sets} {lift.sets === 1 ? 'set' : 'sets'} × {lift.reps} {lift.reps === 1 ? 'rep' : 'reps'}
            </p>
            {ratio !== null && <p className="stat-tile__hint">{ratio}× bodyweight</p>}
          </>
        )}
      </div>
    </section>
  );
}

export default function LiftCube({ liftData }) {
  const [faceIndex, setFaceIndex] = useState(0);
  const turn = () => setFaceIndex((index) => (index + 1) % LIFT_TYPES.length);
  const nextLabel = LIFT_TYPES[(faceIndex + 1) % LIFT_TYPES.length].label;

  return (
    <div className="lift-cube" onDoubleClick={turn} title="Double-click to turn">
      <div className={`lift-cube__body lift-cube__body--face-${faceIndex}`}>
        {LIFT_TYPES.map(({ id, label }, index) => (
          <LiftFace
            key={id}
            label={label}
            lift={liftData.lifts[id]}
            unit={liftData.unit}
            className={`lift-cube__face--${index}`}
            isHidden={index !== faceIndex}
          />
        ))}
      </div>
      <button
        type="button"
        className="icon-button lift-cube__turn"
        onClick={turn}
        aria-label={`Turn to ${nextLabel}`}
      >
        <RotateIcon width={18} height={18} />
      </button>
    </div>
  );
}
