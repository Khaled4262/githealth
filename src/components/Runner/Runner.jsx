/**
 * Runner — a little bald, shirtless runner in black shorts and shoes who runs
 * back and forth along the today bar, either on its top edge or inside it
 * (Settings → Runner).
 *
 * He speaks a random line (from ./lines.js) every 90 seconds, and whenever you
 * hover or focus him.
 * The timer is a single setTimeout that stops while the tab is hidden, so he
 * costs nothing in the background. Lines are picked with an unbiased
 * cryptographic random number (utils/random.js) and never repeat back to back.
 *
 * With reduced motion turned on he stands still at the left end.
 *
 * Earned look: once you've been locked in on more than 25% of the last year,
 * he carries a canoe over his head.
 *
 * @param {{ position?: 'top' | 'inside', hasBoat?: boolean }} props
 */
import { useEffect, useRef, useState } from 'react';
import { pickDifferent } from '../../utils/random.js';
import { RUNNER_LINES } from './lines.js';
import './Runner.css';

/** How often he speaks on his own, and how long each line stays up. */
const SPEAK_EVERY_MS = 90_000;
const SPEECH_MS = 6_000;

export default function Runner({ position = 'top', hasBoat = false }) {
  const trackRef = useRef(null);
  const runnerRef = useRef(null);
  const [speech, setSpeech] = useState(null); // { text, align: 'left' | 'right' } | null

  /** Shows a new line, opening the bubble toward the middle of the bar so it never runs off the edge. */
  function speak() {
    const track = trackRef.current.getBoundingClientRect();
    const runner = runnerRef.current.getBoundingClientRect();
    const align = runner.left - track.left > track.width / 2 ? 'right' : 'left';
    setSpeech((current) => ({ text: pickDifferent(RUNNER_LINES, current?.text), align }));
  }

  const quiet = () => setSpeech(null);

  // Every 90 s: a line for 6 s. Paused (no timers at all) while the tab is hidden.
  useEffect(() => {
    let timer = null;
    const schedule = (delay, action) => {
      clearTimeout(timer);
      timer = setTimeout(action, delay);
    };
    const speakThenRest = () => {
      speak();
      schedule(SPEECH_MS, () => {
        quiet();
        schedule(SPEAK_EVERY_MS - SPEECH_MS, speakThenRest);
      });
    };
    const handleVisibility = () => {
      if (document.hidden) clearTimeout(timer);
      else schedule(SPEAK_EVERY_MS, speakThenRest);
    };

    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div className={`runner-track runner-track--${position}`} ref={trackRef}>
      <div ref={runnerRef} className={`runner${speech ? ' runner--paused' : ''}`}>
        <button
          type="button"
          className="runner__hit"
          aria-label="Runner. Shows a motivational line."
          onPointerEnter={speak}
          onPointerLeave={quiet}
          onFocus={speak}
          onBlur={quiet}
        >
          <span className="runner__facing">
            <RunnerFigure hasBoat={hasBoat} />
          </span>
        </button>
        {speech && (
          <p className={`runner__bubble runner__bubble--${speech.align}`} role="status">
            {speech.text}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * The figure, facing right. Limbs swing from the shoulder and hip (see Runner.css).
 * With `hasBoat`, both arms go up to hold a canoe above his head.
 */
export function RunnerFigure({ hasBoat = false }) {
  return (
    <svg
      className="runner__figure"
      viewBox="0 0 40 60"
      width="48"
      height="72"
      aria-hidden="true"
      focusable="false"
    >
      {/* Back arm and leg, a shade darker for depth */}
      {hasBoat ? (
        <path d="M20.5 17 L16 9 L13 2" className="runner__skin-dark" />
      ) : (
        <g className="runner__limb runner__arm runner__arm--back">
          <path d="M21 17 L18 25 L23 29" className="runner__skin-dark" />
        </g>
      )}
      <g className="runner__limb runner__leg runner__leg--back">
        <path d="M21 34 L19 45 L21 53" className="runner__skin-dark" />
        <rect x="18.5" y="52" width="8" height="3.6" rx="1.6" className="runner__black" />
      </g>

      {/* Head: bald, with a small ear and a shine on top */}
      <circle cx="22.5" cy="8" r="5.6" className="runner__skin-fill" />
      <circle cx="21" cy="8.6" r="1.2" className="runner__shade-fill" />
      <path d="M20 4.2 Q22.5 3 25 4.4" className="runner__shine" />
      <rect x="20.8" y="12.6" width="3.4" height="3.2" rx="1" className="runner__skin-fill" />

      {/* Torso, shirtless, leaning forward */}
      <path d="M16.5 16 Q22 13.5 27.5 16 L25.5 31 L18 31 Z" className="runner__skin-fill" />
      <path d="M19.5 22 Q22 23 24.5 22" className="runner__muscle" />
      <path d="M20 26.5 H24 M20.2 28.8 H23.8" className="runner__muscle" />

      {/* Black shorts */}
      <path d="M17.6 30 H25.8 L26.6 38 H21.8 L21.6 35 L20.8 38 H16.6 Z" className="runner__black" />

      {/* Front leg and arm */}
      <g className="runner__limb runner__leg runner__leg--front">
        <path d="M21 34 L23 45 L21 53" className="runner__skin" />
        <rect x="18.5" y="52" width="8" height="3.6" rx="1.6" className="runner__black" />
      </g>
      {hasBoat ? (
        <>
          <path d="M23 17 L28 9 L31 2" className="runner__skin" />
          {/* Canoe held overhead: long and slim, both ends sweeping up, the bow tipped up a little. */}
          <g className="runner__boat" transform="translate(22 -7) rotate(-10)">
            <path
              d="M-32 -6 Q-22 2 0 2 Q22 2 32 -6 Q24 9 0 9 Q-24 9 -32 -6 Z"
              className="runner__boat-hull"
            />
            <path d="M-29 -4 Q-20 4 0 4 Q20 4 29 -4" className="runner__boat-plank" />
            <path d="M-32 -6 Q-22 2 0 2 Q22 2 32 -6" className="runner__boat-rim" />
          </g>
        </>
      ) : (
        <g className="runner__limb runner__arm runner__arm--front">
          <path d="M22 17 L25 25 L30 22" className="runner__skin" />
        </g>
      )}
    </svg>
  );
}
