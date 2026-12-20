/**
 * Tutorial — "Getting started": a short walkthrough shown the first time the
 * app opens (and again from Settings → More → Getting started, or Ctrl K).
 *
 * The last step shows the privacy & terms. Its Continue button stays dimmed
 * and disabled until the text has been scrolled to the end. Skip jumps
 * straight to that step, so the terms are always shown. On the first run the
 * dialog can't be dismissed with Escape before Continue; when replayed it can.
 *
 * Built on the native <dialog> (focus trap, Escape).
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {boolean} props.hasAccepted  True once the user has continued past the terms before.
 * @param {() => void} props.onClose  Called when the user continues (or closes a replay).
 */
import { useEffect, useRef, useState } from 'react';
import { PrivacyTerms } from '../SettingsMenu/PrivacyNotice.jsx';
import { PALETTE_SHORTCUT } from '../../utils/keyboard.js';
import './Tutorial.css';

const STEPS = [
  {
    title: 'Welcome to GitHealth',
    text: "Every day you're locked in (you trained, ate well, slept well), mark it. Over time you build a year of green squares.",
  },
  {
    title: 'Hold to lock in today',
    text: 'In the bar at the top, press and hold the square until it fills. Click it again to undo. Enter or Space works too.',
  },
  {
    title: 'Turn the cubes',
    text: 'Double-click the streak widget to see when your best streak ran, the PR widget to switch between bench press and deadlift, and the photo widget for the next photo.',
  },
  {
    title: 'Fix any day',
    text: 'Click a square in the calendar to lock in or undo a past day.',
  },
  {
    title: 'Make it yours',
    text: `Settings holds your PRs, up to 3 photos, the weather city, the Drill Sergeant, and backups. Press ${PALETTE_SHORTCUT} for quick actions.`,
  },
];

/** Index of the privacy & terms step, after the regular steps. */
const TERMS_STEP = STEPS.length;
const TOTAL_STEPS = STEPS.length + 1;
/** Within this many pixels of the bottom counts as "scrolled to the end". */
const END_SLACK_PX = 4;

export default function Tutorial({ isOpen, hasAccepted, onClose }) {
  const dialogRef = useRef(null);
  const termsRef = useRef(null);
  const [step, setStep] = useState(0);
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const continuedRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      continuedRef.current = false;
      setStep(0);
      setHasReadTerms(false);
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Short terms that don't need scrolling count as read straight away.
  useEffect(() => {
    if (step === TERMS_STEP) checkTermsScrolled();
  }, [step]);

  function checkTermsScrolled() {
    const box = termsRef.current;
    if (box && box.scrollTop + box.clientHeight >= box.scrollHeight - END_SLACK_PX) setHasReadTerms(true);
  }

  const isTerms = step === TERMS_STEP;

  return (
    <dialog
      ref={dialogRef}
      className="tutorial"
      aria-labelledby="tutorial-title"
      onClose={() => {
        // First run: Continue is the only way out. Browsers may close a modal on
        // Escape even when told not to, so reopen it if that happens.
        if (!hasAccepted && !continuedRef.current) dialogRef.current.showModal();
        else onClose();
      }}
      onCancel={(event) => {
        if (!hasAccepted) event.preventDefault();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !hasAccepted) event.preventDefault();
      }}
    >
      <p className="tutorial__count">
        Getting started · {step + 1} of {TOTAL_STEPS}
      </p>

      {isTerms ? (
        <>
          <h2 id="tutorial-title" className="tutorial__title">
            Privacy &amp; terms
          </h2>
          <div
            ref={termsRef}
            className="tutorial__terms privacy-notice__body"
            tabIndex={0}
            aria-label="Privacy and terms. Scroll to the end to continue."
            onScroll={checkTermsScrolled}
          >
            <PrivacyTerms />
          </div>
          {!hasReadTerms && <p className="tutorial__hint">Scroll to the end to continue.</p>}
        </>
      ) : (
        <>
          <h2 id="tutorial-title" className="tutorial__title">
            {STEPS[step].title}
          </h2>
          <p className="tutorial__text">{STEPS[step].text}</p>
        </>
      )}

      <ol className="tutorial__progress" aria-hidden="true">
        {Array.from({ length: TOTAL_STEPS }, (_, index) => (
          <li key={index} className={`tutorial__dash${index <= step ? ' tutorial__dash--done' : ''}`} />
        ))}
      </ol>

      <div className="tutorial__actions">
        {!isTerms ? (
          <button type="button" className="button" onClick={() => setStep(TERMS_STEP)}>
            Skip
          </button>
        ) : (
          <span />
        )}
        <div className="tutorial__nav">
          {step > 0 && (
            <button type="button" className="button" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          {isTerms ? (
            <button
              type="button"
              className="button tutorial__next"
              disabled={!hasReadTerms}
              onClick={() => {
                continuedRef.current = true;
                dialogRef.current.close();
              }}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              className="button tutorial__next"
              autoFocus
              onClick={() => setStep(step + 1)}
            >
              Next
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
