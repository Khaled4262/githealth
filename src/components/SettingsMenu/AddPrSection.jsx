/**
 * AddPrSection — the "Add PR" part of Settings. Click its header to expand or
 * shrink it in place.
 *
 * Inside: pick the exercise, toggle kg/lb, type the weight and the bodyweight
 * measured for this PR, pick the date (today by default), set sets and reps,
 * then hold "Update PR". The button
 * pulses into a checkmark and back once the PR is saved (dated today).
 * The form starts from the exercise's current PR.
 *
 * @param {{ lifts: ReturnType<typeof import('../../hooks/useLifts.js').useLifts> }} props
 */
import { useEffect, useId, useRef, useState } from 'react';
import CountStepper from '../CountStepper/CountStepper.jsx';
import HoldButton from '../HoldButton/HoldButton.jsx';
import SegmentedControl from '../SegmentedControl/SegmentedControl.jsx';
import UnitToggle from '../UnitToggle/UnitToggle.jsx';
import WeightField from './WeightField.jsx';
import { CheckIcon, ChevronDownIcon, TrophyIcon } from '../Icons/Icons.jsx';
import { toDateKey } from '../../utils/date.js';
import { LIFT_TYPES } from '../../utils/lifts.js';
import DateField from './DateField.jsx';

const SAVED_FEEDBACK_MS = 1600;

// A new entry starts dated today; the other fields start from the exercise's current PR.
const draftFrom = ({ weightKg, bodyweightKg, sets, reps }) => ({
  weightKg,
  bodyweightKg,
  sets,
  reps,
  date: toDateKey(new Date()),
});

export default function AddPrSection({ lifts }) {
  const { liftData, setUnit, saveLift } = lifts;
  const { unit } = liftData;
  const bodyId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [exercise, setExercise] = useState(LIFT_TYPES[0].id);
  const [draft, setDraft] = useState(() => draftFrom(liftData.lifts[LIFT_TYPES[0].id]));
  const [feedback, setFeedback] = useState(null); // 'saved' | 'missing-weight' | null
  const feedbackTimer = useRef(null);

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const name = LIFT_TYPES.find((type) => type.id === exercise).name;
  const update = (changes) => setDraft((current) => ({ ...current, ...changes }));

  function chooseExercise(id) {
    setExercise(id);
    setDraft(draftFrom(liftData.lifts[id]));
    setFeedback(null);
  }

  function handleSave() {
    clearTimeout(feedbackTimer.current);
    if (!draft.weightKg) {
      setFeedback('missing-weight');
      return;
    }
    saveLift(exercise, draft);
    setFeedback('saved');
    feedbackTimer.current = setTimeout(() => setFeedback(null), SAVED_FEEDBACK_MS);
  }

  const isSaved = feedback === 'saved';

  return (
    <section className={`settings-menu__section add-pr${isOpen ? ' add-pr--open' : ''}`}>
      <button
        type="button"
        className="add-pr__toggle"
        aria-expanded={isOpen}
        aria-controls={bodyId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="add-pr__title">
          <TrophyIcon />
          Add PR
        </span>
        <ChevronDownIcon className="add-pr__chevron" />
      </button>

      <div id={bodyId} className="add-pr__body" inert={!isOpen}>
        <div className="add-pr__inner">
          <SegmentedControl
            label="Exercise"
            options={LIFT_TYPES.map(({ id, name: label }) => ({ value: id, label }))}
            value={exercise}
            onChange={chooseExercise}
          />

          <div className="settings-menu__row">
            <span className="settings-menu__field-label">Unit</span>
            <UnitToggle value={unit} onChange={setUnit} label="Weight unit" />
          </div>

          <div className="settings-menu__row">
            <span className="settings-menu__field-label">Weight</span>
            <WeightField
              key={`${exercise}-weight`}
              label={`${name} weight`}
              weightKg={draft.weightKg}
              unit={unit}
              onChange={(weightKg) => update({ weightKg })}
            />
          </div>

          <div className="settings-menu__row">
            <span className="settings-menu__field-label">Bodyweight</span>
            <WeightField
              key={`${exercise}-bodyweight`}
              label={`Bodyweight for this ${name.toLowerCase()} PR`}
              weightKg={draft.bodyweightKg}
              unit={unit}
              onChange={(bodyweightKg) => update({ bodyweightKg })}
            />
          </div>

          <div className="settings-menu__row">
            <span className="settings-menu__field-label">Date</span>
            <DateField
              label={`Date of this ${name.toLowerCase()} PR`}
              value={draft.date}
              onChange={(date) => update({ date })}
            />
          </div>

          <div className="settings-menu__counts">
            <div className="settings-menu__count">
              <span className="settings-menu__field-label" aria-hidden="true">
                Sets
              </span>
              <CountStepper label={`${name} sets`} value={draft.sets} onChange={(sets) => update({ sets })} />
            </div>
            <div className="settings-menu__count">
              <span className="settings-menu__field-label" aria-hidden="true">
                Reps
              </span>
              <CountStepper label={`${name} reps`} value={draft.reps} onChange={(reps) => update({ reps })} />
            </div>
          </div>

          <HoldButton
            className={`settings-menu__action add-pr__save${isSaved ? ' add-pr__save--saved' : ''}`}
            onConfirm={handleSave}
          >
            <span className={`icon-morph${isSaved ? ' icon-morph--done' : ''}`} aria-hidden="true">
              <TrophyIcon className="icon-morph__from" />
              <CheckIcon className="icon-morph__to" />
            </span>
            {isSaved ? 'PR updated' : 'Hold to update PR'}
          </HoldButton>

          {feedback === 'missing-weight' && (
            <p className="settings-menu__status settings-menu__status--error" role="alert">
              Enter the weight first.
            </p>
          )}
          {isSaved && (
            <p className="visually-hidden" role="status">
              {name} PR updated.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
