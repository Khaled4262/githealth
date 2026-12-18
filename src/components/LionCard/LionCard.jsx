/**
 * LionCard — the square photo panel: the lion first, then the user's own
 * photos (added in Settings).
 *
 * Photos change with a cube turn up or down: the panel is the front face of a
 * cube, and the next photo rolls in from the bottom face (the previous one
 * from the top).
 *
 * - Turns to the next photo by itself every few seconds; pauses while hovered
 *   or focused, and doesn't move on its own with reduced motion (manual
 *   changes then switch instantly).
 * - Tap or click for the next photo; swipe left/right to go forward/back;
 *   ↑/↓ (or ←/→) when the panel has keyboard focus.
 * - With only the lion it is a plain photo.
 *
 * The lion is the same photo as the logo (assets/logo.jpg). `npm run icons`
 * writes the big version to src/assets/lion.jpg.
 *
 * @param {{ photos?: { id: string, src: string }[], className?: string }} props
 */
import { useEffect, useRef, useState } from 'react';
import lionUrl from '../../assets/lion.jpg';
import './LionCard.css';

const SLIDE_MS = 6000;
const SWIPE_PX = 40;
const TAP_PX = 8;

const LION = { id: 'lion', src: lionUrl, alt: 'A lion staring straight ahead, mane lit by warm light' };

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Slide({ slide, face }) {
  return (
    <img
      className={`lion-card__face lion-card__face--${face}${slide.id === 'lion' ? ' lion-card__face--lion' : ''}`}
      src={slide.src}
      alt={face === 'front' ? slide.alt : ''}
      aria-hidden={face !== 'front'}
      draggable={false}
    />
  );
}

export default function LionCard({ photos = [], className = '' }) {
  const slides = [LION, ...photos.map((photo, index) => ({ ...photo, alt: `Your photo ${index + 1}` }))];
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState(null); // { to: number, direction: 'up' | 'down' } | null
  const [isPaused, setIsPaused] = useState(false);
  const pointerStart = useRef(null);

  const current = Math.min(index, count - 1); // a photo may have been removed

  function go(step) {
    if (count < 2 || turn) return; // one turn at a time
    const to = (current + step + count) % count;
    if (prefersReducedMotion()) setIndex(to);
    else setTurn({ to, direction: step > 0 ? 'up' : 'down' });
  }

  function finishTurn(event) {
    if (!turn || event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    setIndex(turn.to);
    setTurn(null);
  }

  // Auto-advance (also re-arms after each manual change).
  useEffect(() => {
    if (count < 2 || isPaused || turn || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => go(1), SLIDE_MS);
    return () => clearTimeout(timer);
  });

  if (count === 1) {
    return (
      <figure className={`lion-card ${className}`.trim()}>
        <img className="lion-card__image lion-card__face--lion" src={lionUrl} alt={LION.alt} />
      </figure>
    );
  }

  return (
    <figure
      className={`lion-card lion-card--cube ${className}`.trim()}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={`Photo ${current + 1} of ${count}. Click or use the arrow keys for the next photo.`}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') go(1);
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') go(-1);
        else return;
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        pointerStart.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (pointerStart.current === null) return;
        const delta = event.clientX - pointerStart.current;
        pointerStart.current = null;
        if (Math.abs(delta) >= SWIPE_PX) go(delta < 0 ? 1 : -1);
        else if (Math.abs(delta) <= TAP_PX) go(1);
      }}
    >
      <div
        className={`lion-card__cube${turn ? ` lion-card__cube--turn-${turn.direction}` : ''}`}
        onTransitionEnd={finishTurn}
      >
        <Slide slide={slides[current]} face="front" />
        {turn && <Slide slide={slides[turn.to]} face={turn.direction === 'up' ? 'bottom' : 'top'} />}
      </div>
    </figure>
  );
}
