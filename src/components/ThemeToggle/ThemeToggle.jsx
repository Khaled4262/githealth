/**
 * ThemeToggle — a morphing segmented toggle.
 *
 * Idle, it is a single icon button showing the current theme. Hovered,
 * focused or tapped, it morphs (shape morph) into a pill with two segments,
 * light and dark, and a sliding thumb under the active one. Picking a segment
 * slides the thumb, then the pill collapses back into the icon button.
 *
 * The pill grows to the left over its neighbour, so nothing else moves.
 *
 * Keyboard: it is a radio group. Tab lands on the active segment (and opens
 * the pill); ←/→ switch themes; Tab away closes it.
 *
 * @param {{ theme: 'light' | 'dark', onChange: (theme: 'light' | 'dark') => void }} props
 */
import { useEffect, useRef, useState } from 'react';
import { MoonIcon, SunIcon } from '../Icons/Icons.jsx';
import './ThemeToggle.css';

const OPTIONS = [
  { value: 'light', label: 'Light theme', Icon: SunIcon },
  { value: 'dark', label: 'Dark theme', Icon: MoonIcon },
];

const COLLAPSE_AFTER_PICK_MS = 650;

export default function ThemeToggle({ theme, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const collapseTimer = useRef(null);

  useEffect(() => () => clearTimeout(collapseTimer.current), []);

  const activeIndex = OPTIONS.findIndex((option) => option.value === theme);

  function open() {
    clearTimeout(collapseTimer.current);
    setIsOpen(true);
  }

  function pick(value) {
    if (!isOpen) {
      open(); // first tap on touch screens just opens the pill
      return;
    }
    onChange(value);
    clearTimeout(collapseTimer.current);
    collapseTimer.current = setTimeout(() => setIsOpen(false), COLLAPSE_AFTER_PICK_MS);
  }

  function handleKeyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next =
      OPTIONS[(activeIndex + (event.key === 'ArrowRight' ? 1 : -1) + OPTIONS.length) % OPTIONS.length];
    onChange(next.value);
    rootRef.current.querySelector(`[data-value="${next.value}"]`)?.focus();
  }

  return (
    <div className="theme-toggle">
      <div
        ref={rootRef}
        className={`theme-toggle__pill${isOpen ? ' theme-toggle__pill--open' : ''}`}
        style={{ '--active': activeIndex }}
        role="radiogroup"
        aria-label="Theme"
        onPointerEnter={(event) => event.pointerType === 'mouse' && open()}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setIsOpen(false)}
        onFocus={open}
        onBlur={(event) => {
          if (!rootRef.current.contains(event.relatedTarget)) setIsOpen(false);
        }}
        onKeyDown={handleKeyDown}
      >
        <div className="theme-toggle__track">
          <span className="theme-toggle__thumb" aria-hidden="true" />
          {OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === theme}
              aria-label={label}
              title={label}
              tabIndex={value === theme ? 0 : -1}
              data-value={value}
              className="theme-toggle__segment"
              onClick={() => pick(value)}
            >
              <Icon width={18} height={18} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
