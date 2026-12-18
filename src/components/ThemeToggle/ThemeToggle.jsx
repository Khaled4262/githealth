/**
 * ThemeToggle — an expanding segmented toggle with a sliding indicator.
 *
 * Idle: one round icon button; the current theme's icon (sun or moon) sits in
 * a filled accent circle (the thumb), with an accent outline and underglow.
 *
 * On click, three chained phases (~200ms each, ease-in-out, never overlapping):
 *   1. expanding  — the button widens into a pill twice its width, one
 *                   continuous border, both icons side by side (sun | moon)
 *   2. sliding    — the thumb slides to the other icon; the theme switches
 *                   when it lands
 *   3. collapsing — the pill shrinks back to one round button showing the new theme
 *
 * A small state machine (idle → expanding → sliding → collapsing → idle)
 * advances on each CSS transition's end. The look of every phase is pure CSS,
 * keyed off data attributes: no inline styles, so it works under a strict CSP.
 * Clicks are ignored while animating. With reduced motion the theme switches
 * at once, without the morph.
 *
 * @param {{ theme: 'light' | 'dark', onChange: (theme: 'light' | 'dark') => void }} props
 */
import { useEffect, useRef, useState } from 'react';
import { MoonIcon, SunIcon } from '../Icons/Icons.jsx';
import './ThemeToggle.css';

/** Safety net per phase, in case a transitionend never arrives (e.g. tab hidden). */
const PHASE_TIMEOUT_MS = 450;

const otherTheme = (theme) => (theme === 'dark' ? 'light' : 'dark');

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function ThemeToggle({ theme, onChange }) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'expanding' | 'sliding' | 'collapsing'
  const [target, setTarget] = useState(null);
  const phaseRef = useRef(phase);
  const timerRef = useRef(null);

  function goTo(next) {
    phaseRef.current = next;
    setPhase(next);
  }

  // Each phase gets a fallback timer that advances it if its transition doesn't report back.
  useEffect(() => {
    clearTimeout(timerRef.current);
    if (phase !== 'idle') timerRef.current = setTimeout(() => advance(phase), PHASE_TIMEOUT_MS);
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function advance(from) {
    if (phaseRef.current !== from) return; // already moved on (transition end and timer both fired)
    if (from === 'expanding') {
      goTo('sliding');
    } else if (from === 'sliding') {
      onChange(target); // the thumb has landed: switch now
      goTo('collapsing');
    } else {
      goTo('idle');
    }
  }

  function handleClick() {
    if (phaseRef.current !== 'idle') return; // ignore clicks while animating
    const next = otherTheme(theme);
    if (prefersReducedMotion()) {
      onChange(next);
      return;
    }
    setTarget(next);
    goTo('expanding');
  }

  // Transition ends bubble up from the thumb; the pill's own width ends here too.
  function handleTransitionEnd(event) {
    const isPill = event.target === event.currentTarget;
    const isThumb = event.target.classList.contains('theme-toggle__thumb');
    const current = phaseRef.current;
    if (isPill && event.propertyName === 'width' && (current === 'expanding' || current === 'collapsing')) {
      advance(current);
    } else if (isThumb && event.propertyName === 'transform' && current === 'sliding') {
      advance('sliding');
    }
  }

  // Where the thumb sits: on the current theme, or on the target once it starts sliding.
  const thumbOn = phase === 'sliding' || phase === 'collapsing' ? target : theme;
  const isDark = theme === 'dark';

  return (
    <div className="theme-toggle">
      <button
        type="button"
        className="theme-toggle__pill"
        data-phase={phase}
        data-thumb={thumbOn}
        aria-pressed={isDark}
        aria-label="Dark theme"
        title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        onClick={handleClick}
        onTransitionEnd={handleTransitionEnd}
      >
        <span className="theme-toggle__track" aria-hidden="true">
          <span className="theme-toggle__thumb" />
          <span className="theme-toggle__icon theme-toggle__icon--light">
            <SunIcon width={18} height={18} />
          </span>
          <span className="theme-toggle__icon theme-toggle__icon--dark">
            <MoonIcon width={18} height={18} />
          </span>
        </span>
      </button>
    </div>
  );
}
