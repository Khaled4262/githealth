/**
 * Tutorial — "Getting started": a short walkthrough shown the first time the
 * app opens (and again from Settings → More → Getting started, or Ctrl K).
 *
 * The Drill Sergeant narrates it: he introduces himself, then GitHealth, and
 * each line types itself out beside him while he bobs as he talks.
 *
 * It is a guided tour: each step lights up the part of the page it talks about
 * (the rest dims), scrolls it into view, and the card glides next to it. Steps
 * without a target sit in the middle. The spotlight follows scrolling and
 * resizing; with reduced motion it jumps instead of gliding.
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
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RunnerFigure } from '../Runner/Runner.jsx';
import { PrivacyTerms } from '../SettingsMenu/PrivacyNotice.jsx';
import { PALETTE_SHORTCUT } from '../../utils/keyboard.js';
import './Tutorial.css';
import { prefersReducedMotion } from '../../utils/motion.js';

const SETTINGS_BUTTON = '.settings-menu > .icon-button';
/**
 * "Make it yours" walks the header: the theme flips dark → light → dark, then
 * the spotlight visits Settings and Ctrl K in the user's own theme (null).
 */
const HEADER_PREVIEW = [
  { target: '.theme-toggle', theme: 'dark' },
  { target: '.theme-toggle', theme: 'light' },
  { target: '.theme-toggle', theme: 'dark' },
  { target: SETTINGS_BUTTON, theme: null },
  { target: '.header__palette', theme: null },
  { target: '.theme-toggle', theme: null },
];

/**
 * The tour, in the Drill Sergeant's words. `target` is a CSS selector for the
 * part of the page a step lights up (none = the card sits in the middle).
 */
const STEPS = [
  {
    title: 'Drill Sergeant, reporting',
    text: "Listen up recruit! I'm not here to cheer you on. I'm running laps on this screen all year long, just to prove it can be done. Pick your standard and try to keep up.",
  },
  {
    title: 'This is GitHealth',
    text: "Everybody wants to talk about who they're gonna be this year. Stop talking. Pick one standard. Show up every single day.",
  },
  {
    title: 'Hold to lock in today',
    target: '.today-card .lock-square',
    text: 'See that square? Fill it up to count your day. Click it to undo.',
  },
  {
    title: 'Turn the cubes',
    target: '.overview',
    text: 'Double-click the streak widget to see when your best run happened, the PR widget to switch between PRs, and the photo widget for the next one.',
  },
  {
    title: 'Fix any day',
    target: '.graph',
    text: 'Forgot to log a day? Click its square in the calendar. I might not know if you are being honest, but you will.',
  },
  {
    title: 'Make it yours',
    preview: HEADER_PREVIEW,
    text: `Day or night, I'm always running. Settings hold your PRs, photos, the weather city, my spot on the bar, and backups. ${PALETTE_SHORTCUT} gets you quick actions.`,
  },
  {
    title: 'Start over any time',
    target: SETTINGS_BUTTON,
    text: 'Want to quit, like the ***** you are? Settings → More → Hold to delete from this device wipes everything here. Export a backup first.',
  },
];

/** What he says above the privacy & terms. */
const TERMS_LINE = 'Last thing, recruit. Read the rules, all the way down.';

/** Narration speed: characters added per tick, and the tick length. */
const TYPE_CHARS_PER_TICK = 2;
const TYPE_TICK_MS = 28;

/** Space between the spotlight and what it lights up, and between it and the card. */
const SPOT_PADDING_PX = 8;
const CARD_GAP_PX = 14;
const EDGE_PX = 16;

/**
 * Where the spotlight and the card go for a target's box: the card below the
 * target if it fits, else above, else over the bottom of the window.
 */
function placeAround(rect, cardWidth, cardHeight) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (!rect) {
    return {
      spot: null,
      card: {
        left: (vw - cardWidth) / 2,
        top: Math.max(EDGE_PX, Math.min(vh * 0.14, vh - cardHeight - EDGE_PX)),
      },
    };
  }
  const spot = {
    left: rect.left - SPOT_PADDING_PX,
    top: rect.top - SPOT_PADDING_PX,
    width: rect.width + 2 * SPOT_PADDING_PX,
    height: rect.height + 2 * SPOT_PADDING_PX,
  };
  const below = spot.top + spot.height + CARD_GAP_PX;
  const above = spot.top - CARD_GAP_PX - cardHeight;
  let top = vh - EDGE_PX - cardHeight;
  if (below + cardHeight <= vh - EDGE_PX) top = below;
  else if (above >= EDGE_PX) top = above;
  const centred = rect.left + rect.width / 2 - cardWidth / 2;
  const left = Math.min(Math.max(centred, EDGE_PX), vw - EDGE_PX - cardWidth);
  return { spot, card: { left, top } };
}

/** Index of the privacy & terms step, after the regular steps. */
const TERMS_STEP = STEPS.length;
const TOTAL_STEPS = STEPS.length + 1;
/** Within this many pixels of the bottom counts as "scrolled to the end". */
const END_SLACK_PX = 4;

/**
 * The Drill Sergeant "says" `text`: it types itself out (all at once with
 * reduced motion; a click shows the rest). Space for the whole line is kept
 * from the start so the card doesn't grow, and screen readers get the full
 * text straight away.
 */
function Narration({ text }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? text.length : 0));
  const isTyping = shown < text.length;

  useEffect(() => {
    if (!isTyping) return undefined;
    const timer = setTimeout(() => setShown((count) => count + TYPE_CHARS_PER_TICK), TYPE_TICK_MS);
    return () => clearTimeout(timer);
  }, [shown, isTyping]);

  return (
    <div className={`tutorial__say${isTyping ? ' tutorial__say--talking' : ''}`}>
      <span className="tutorial__sergeant" aria-hidden="true">
        <RunnerFigure />
      </span>
      <p className="tutorial__text" onClick={() => setShown(text.length)}>
        <span className="visually-hidden">{text}</span>
        <span className="tutorial__text-full" aria-hidden="true">
          {text}
        </span>
        <span className="tutorial__text-typed" aria-hidden="true">
          {text.slice(0, shown)}
        </span>
      </p>
    </div>
  );
}

export default function Tutorial({ isOpen, hasAccepted, setPreviewTheme, onClose }) {
  const dialogRef = useRef(null);
  const termsRef = useRef(null);
  const cardRef = useRef(null);
  const [layout, setLayout] = useState(null); // { spot, card } | null until measured
  const [step, setStep] = useState(0);
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const continuedRef = useRef(false);

  // A layout effect, so the dialog is open before the spotlight below measures.
  useLayoutEffect(() => {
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
  const preview = isOpen && STEPS[step]?.preview;
  const [phase, setPhase] = useState(0);
  const frame = preview?.[phase];
  const target = frame?.target ?? STEPS[step]?.target;

  useLayoutEffect(() => {
    if (!preview) {
      setPhase(0);
      return;
    }
    setPreviewTheme(frame.theme);
    return () => setPreviewTheme(null);
  }, [preview, frame, setPreviewTheme]);

  useEffect(() => {
    if (!preview || phase === preview.length - 1) return;
    const timer = setTimeout(() => setPhase(phase + 1), 1100);
    return () => clearTimeout(timer);
  }, [preview, phase]);

  const measure = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    const element = target ? document.querySelector(target) : null;
    setLayout(placeAround(element?.getBoundingClientRect() ?? null, card.offsetWidth, card.offsetHeight));
  }, [target]);

  // Each step: start the card at its top and re-place it (its height may change
  // even when the target doesn't).
  useLayoutEffect(() => {
    if (!isOpen) return;
    cardRef.current.scrollTop = 0;
    measure();
  }, [step, isOpen, measure]);

  // On each step: bring the target into view, then keep the spotlight on it
  // while the page scrolls (including that smooth scroll) or resizes.
  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    const element = target ? document.querySelector(target) : null;
    element?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    measure();
    let frame = 0;
    const onChange = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
    };
    window.addEventListener('scroll', onChange, { capture: true, passive: true });
    window.addEventListener('resize', onChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onChange, { capture: true });
      window.removeEventListener('resize', onChange);
    };
  }, [isOpen, target, measure]);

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
      <div
        className={`tutorial__spot${layout?.spot ? '' : ' tutorial__spot--none'}`}
        style={layout?.spot ?? undefined}
        aria-hidden="true"
      />
      <div ref={cardRef} className="tutorial__card" style={layout?.card ?? { visibility: 'hidden' }}>
        <p className="tutorial__count">
          Getting started · {step + 1} of {TOTAL_STEPS}
        </p>

        {isTerms ? (
          <>
            <h2 id="tutorial-title" className="tutorial__title">
              Privacy &amp; terms
            </h2>
            <Narration key="terms" text={TERMS_LINE} />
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
            <Narration key={step} text={STEPS[step].text} />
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
                Continue
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
