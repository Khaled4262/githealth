/**
 * RunnerSection — "Drill Sergeant": where the runner runs, on the today bar's
 * top edge or inside the bar.
 *
 * @param {Object} props
 * @param {'top' | 'inside'} props.position
 * @param {(position: 'top' | 'inside') => void} props.onChange
 */
import SegmentedControl from '../SegmentedControl/SegmentedControl.jsx';

const POSITION_OPTIONS = [
  { value: 'top', label: 'On top' },
  { value: 'inside', label: 'Inside' },
];

export default function RunnerSection({ position, onChange }) {
  return (
    <section className="settings-menu__section">
      <div className="settings-menu__row">
        <h3 className="settings-menu__label">Drill Sergeant</h3>
        <SegmentedControl
          label="Where the Drill Sergeant runs"
          options={POSITION_OPTIONS}
          value={position}
          onChange={onChange}
        />
      </div>
    </section>
  );
}
