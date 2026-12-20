/**
 * LionCard — the square photo widget: the lion first, then the user's own
 * photos (added in Settings).
 *
 * The whole widget is a cube that turns top to bottom: the next photo is on
 * the cube's top face and rolls down to the front. It always turns the same
 * way. Each face is a full card (rounded corners and outline), so the card
 * itself turns, not just the picture inside it.
 *
 * - Changes by itself every 7.5 s unless turned off in Settings; pauses while
 *   hovered or focused, and never with reduced motion (manual changes then
 *   switch instantly).
 * - Double-click (like the other cubes) or swipe for the next photo; ↓/→ or
 *   ↑/← when it has keyboard focus.
 * - With only the lion it is a plain photo.
 *
 * @param {{ photos?: { id: string, src: string }[], autoplay?: boolean, className?: string }} props
 */
import { useEffect, useRef, useState } from 'react';
import lionUrl from '../../assets/lion.jpg';
import './LionCard.css';

const SLIDE_MS = 7500;
const SWIPE_PX = 40;

const LION = { id: 'lion', src: lionUrl, alt: 'A lion staring straight ahead, mane lit by warm light' };

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Face({ slide, face }) {
  return (
    <div className={`lion-card__face lion-card__face--${face}`} aria-hidden={face !== 'front'}>
      <img
        className={`lion-card__image${slide.id === 'lion' ? ' lion-card__image--lion' : ''}`}
        src={slide.src}
        alt={face === 'front' ? slide.alt : ''}
        draggable={false}
      />
    </div>
  );
}

export default function LionCard({ photos = [], autoplay = true, className = '' }) {
  const slides = [LION, ...photos.map((photo, index) => ({ ...photo, alt: `Your photo ${index + 1}` }))];
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [turningTo, setTurningTo] = useState(null); // index of the photo rolling in, or null
  const [isPaused, setIsPaused] = useState(false);
  const pointerStart = useRef(null);

  const current = Math.min(index, count - 1); // a photo may have been removed

  function go(step) {
    if (count < 2 || turningTo !== null) return; // one turn at a time
    const to = (current + step + count) % count;
    if (prefersReducedMotion()) setIndex(to);
    else setTurningTo(to);
  }

  function finishTurn(event) {
    if (turningTo === null || event.target !== event.currentTarget || event.propertyName !== 'transform')
      return;
    setIndex(turningTo);
    setTurningTo(null);
  }

  // Auto-advance (also re-arms after each manual change).
  useEffect(() => {
    if (!autoplay || count < 2 || isPaused || turningTo !== null || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => go(1), SLIDE_MS);
    return () => clearTimeout(timer);
  });

  if (count === 1) {
    return (
      <figure className={`lion-card ${className}`.trim()}>
        <Face slide={LION} face="front" />
      </figure>
    );
  }

  return (
    <figure
      className={`lion-card lion-card--cube ${className}`.trim()}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={`Photo ${current + 1} of ${count}. Double-click or use the arrow keys for the next photo.`}
      title="Double-click for the next photo"
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onDoubleClick={() => go(1)}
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
      }}
    >
      <div
        className={`lion-card__cube${turningTo !== null ? ' lion-card__cube--turning' : ''}`}
        onTransitionEnd={finishTurn}
      >
        <Face slide={slides[current]} face="front" />
        {turningTo !== null && <Face slide={slides[turningTo]} face="top" />}
      </div>
    </figure>
  );
}
