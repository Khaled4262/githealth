/**
 * Runner — a little bald, shirtless runner in black shorts and shoes who runs
 * back and forth along the top edge of the bar he's placed in. Hover him (or
 * focus him with the keyboard) and he stops and says one of his lines.
 *
 * With reduced motion turned on he stands still at the left end.
 */
import { useRef, useState } from 'react';
import './Runner.css';

const QUOTES = [
  "Who's gonna carry the boats? And the logs?!",
  'Pain unlocks a secret doorway in the mind, one that leads to both peak performance, and beautiful silence.',
  "When your mind tells you to quit, you're usually only at about 40% of your real capacity.",
];

function pickQuote(previous) {
  const options = QUOTES.filter((quote) => quote !== previous);
  return options[Math.floor(Math.random() * options.length)];
}

export default function Runner() {
  const trackRef = useRef(null);
  const [speech, setSpeech] = useState(null); // { text, align: 'left' | 'right' } | null

  function speak(event) {
    const track = trackRef.current.getBoundingClientRect();
    const runner = event.currentTarget.getBoundingClientRect();
    // Open the bubble toward the middle of the bar so it never runs off the edge.
    const align = runner.left - track.left > track.width / 2 ? 'right' : 'left';
    setSpeech((current) => ({ text: pickQuote(current?.text), align }));
  }

  const quiet = () => setSpeech(null);

  return (
    <div className="runner-track" ref={trackRef}>
      <div className={`runner${speech ? ' runner--paused' : ''}`}>
        <button
          type="button"
          className="runner__hit"
          aria-label="Runner. Shows a motivational quote."
          onPointerEnter={speak}
          onPointerLeave={quiet}
          onFocus={speak}
          onBlur={quiet}
        >
          <span className="runner__facing">
            <RunnerFigure />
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

/** The figure, facing right. Limbs swing from the shoulder and hip (see Runner.css). */
function RunnerFigure() {
  return (
    <svg className="runner__figure" viewBox="0 0 40 60" width="48" height="72" aria-hidden="true" focusable="false">
      {/* Back arm and leg, a shade darker for depth */}
      <g className="runner__limb runner__arm runner__arm--back">
        <path d="M21 17 L18 25 L23 29" className="runner__skin-dark" />
      </g>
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
      <g className="runner__limb runner__arm runner__arm--front">
        <path d="M22 17 L25 25 L30 22" className="runner__skin" />
      </g>
    </svg>
  );
}
