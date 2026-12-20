/**
 * Tutorial — a short walkthrough shown the first time the app opens (and from
 * Settings → More → "Show the tutorial").
 *
 * Built on the native <dialog> (focus trap, Escape to close). Back / Next move
 * between steps; Skip or Done close it and it won't open on its own again.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose  Called when the walkthrough is finished or skipped.
 */
import { useEffect, useRef, useState } from 'react';
import { PALETTE_SHORTCUT } from '../../utils/keyboard.js';
import './Tutorial.css';

const STEPS = [
  {
    title: 'Welcome to GitHealth',
    text: "Every day you're locked in (you trained, ate well, slept well), mark it. Over time you build a year of green squares.",
  },
  {
    title: 'Hold to lock in today',
    text: 'In the bar at the top, press and hold the square until it fills. Hold it again to undo. Enter or Space works too.',
  },
  {
    title: 'Turn the cubes',
    text: 'Double-click (or double-tap) the streak widget to see when your best streak ran, and the PR widget to switch between bench press and deadlift.',
  },
  {
    title: 'Fix any day',
    text: 'Click a square in the calendar to lock in or undo a past day.',
  },
  {
    title: 'Make it yours',
    text: `Settings (the gear) holds your PRs, up to 3 photos, the weather city, the runner's spot, and backups. Press ${PALETTE_SHORTCUT} for quick actions.`,
  },
];

export default function Tutorial({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setStep(0);
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const isLast = step === STEPS.length - 1;
  const { title, text } = STEPS[step];

  return (
    <dialog
      ref={dialogRef}
      className="tutorial"
      aria-labelledby="tutorial-title"
      aria-describedby="tutorial-text"
      onClose={onClose}
    >
      <p className="tutorial__count">
        Step {step + 1} of {STEPS.length}
      </p>
      <h2 id="tutorial-title" className="tutorial__title">
        {title}
      </h2>
      <p id="tutorial-text" className="tutorial__text">
        {text}
      </p>

      <ol className="tutorial__progress" aria-hidden="true">
        {STEPS.map((item, index) => (
          <li key={item.title} className={`tutorial__dash${index <= step ? ' tutorial__dash--done' : ''}`} />
        ))}
      </ol>

      <div className="tutorial__actions">
        <button type="button" className="tutorial__skip" onClick={() => dialogRef.current.close()}>
          Skip
        </button>
        <div className="tutorial__nav">
          {step > 0 && (
            <button type="button" className="button" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          <button
            type="button"
            className="button tutorial__next"
            autoFocus
            onClick={() => (isLast ? dialogRef.current.close() : setStep(step + 1))}
          >
            {isLast ? 'Done' : 'Next'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
