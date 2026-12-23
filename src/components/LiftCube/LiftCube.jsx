/**
 * LiftCube — the PR widget: bench press on the front face, deadlift on the
 * side. Double-click (or double-tap) to turn it (see Cube).
 *
 * Read-only: PRs are edited in Settings.
 *
 * @param {Object} props
 * @param {ReturnType<typeof import('../../utils/lifts.js').defaultLiftData>} props.liftData
 */
import Odometer from '../Odometer/Odometer.jsx';
import Cube from '../Cube/Cube.jsx';
import StatTile from '../StatTile/StatTile.jsx';
import { formatShortDate } from '../../utils/date.js';
import { LIFT_TYPES, bodyweightRatio, toDisplayWeight } from '../../utils/lifts.js';
import { pluralize } from '../../utils/text.js';
import './LiftCube.css';

function LiftFace({ label, lift, unit, className, ...rest }) {
  const weight = toDisplayWeight(lift.weightKg, unit);
  const ratio = bodyweightRatio(lift.weightKg, lift.bodyweightKg);
  const date = lift.date && (
    <span className="lift-cube__date">{formatShortDate(lift.date, { withYear: true })}</span>
  );

  return (
    <StatTile label={label} aside={date} className={className} {...rest}>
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
            <Odometer value={weight} />
            <span className="stat-tile__unit">{unit}</span>
          </p>
          <p className="lift-cube__volume">
            {pluralize(lift.sets, 'set')} × {pluralize(lift.reps, 'rep')}
          </p>
          {ratio !== null && <p className="stat-tile__hint">{ratio}× bodyweight</p>}
        </>
      )}
    </StatTile>
  );
}

export default function LiftCube({ liftData }) {
  return (
    <Cube
      labels={LIFT_TYPES.map((type) => type.label)}
      faces={LIFT_TYPES.map(({ id, label }) => (
        <LiftFace key={id} label={label} lift={liftData.lifts[id]} unit={liftData.unit} />
      ))}
    />
  );
}
