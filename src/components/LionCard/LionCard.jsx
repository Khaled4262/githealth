/**
 * LionCard — the square photo panel: the lion first, then the user's own
 * photos (added in Settings), as a crossfading slideshow.
 *
 * - Moves on by itself every few seconds; pauses while hovered or focused,
 *   and stays put when the system asks for reduced motion.
 * - Dots under the photo pick a slide; swipe left/right on touch screens;
 *   ←/→ when the panel has keyboard focus.
 * - With only the lion it is a plain photo, no controls.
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

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function LionCard({ photos = [], className = '' }) {
  const slides = [
    { id: 'lion', src: lionUrl, alt: 'A lion staring straight ahead, mane lit by warm light' },
    ...photos.map((photo, index) => ({ ...photo, alt: `Your photo ${index + 1}` })),
  ];
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const swipeStart = useRef(null);

  const current = Math.min(index, count - 1); // a photo may have been removed
  const go = (step) => setIndex((value) => (Math.min(value, count - 1) + step + count) % count);

  useEffect(() => {
    if (count < 2 || isPaused || prefersReducedMotion()) return undefined;
    const timer = setInterval(() => setIndex((value) => (value + 1) % count), SLIDE_MS);
    return () => clearInterval(timer);
  }, [count, isPaused]);

  if (count === 1) {
    return (
      <figure className={`lion-card ${className}`.trim()}>
        <img className="lion-card__image lion-card__image--lion" src={lionUrl} alt={slides[0].alt} />
      </figure>
    );
  }

  return (
    <figure
      className={`lion-card lion-card--slideshow ${className}`.trim()}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={`Photos, ${current + 1} of ${count}. Use the arrow keys to change.`}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1);
        else if (event.key === 'ArrowLeft') go(-1);
        else return;
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        swipeStart.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (swipeStart.current === null) return;
        const delta = event.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(delta) >= SWIPE_PX) go(delta < 0 ? 1 : -1);
      }}
    >
      {slides.map((slide, slideIndex) => (
        <img
          key={slide.id}
          className={`lion-card__image${slide.id === 'lion' ? ' lion-card__image--lion' : ''}${
            slideIndex === current ? ' lion-card__image--active' : ''
          }`}
          src={slide.src}
          alt={slide.alt}
          aria-hidden={slideIndex !== current}
          draggable={false}
        />
      ))}

      <div className="lion-card__dots">
        {slides.map((slide, slideIndex) => (
          <button
            key={slide.id}
            type="button"
            className={`lion-card__dot${slideIndex === current ? ' lion-card__dot--active' : ''}`}
            aria-label={`Show photo ${slideIndex + 1}`}
            aria-current={slideIndex === current}
            tabIndex={-1}
            onClick={() => setIndex(slideIndex)}
          />
        ))}
      </div>
    </figure>
  );
}
