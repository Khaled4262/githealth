/**
 * useMagnet — makes part of a button lean toward the pointer when it comes
 * very close (within `radius` px of the button's centre).
 *
 * It only sets two CSS variables on the button, --magnet-x and --magnet-y (in
 * px, at most `pull` each); CSS decides what moves (see SettingsMenu.css).
 * One passive pointermove listener, throttled to one update per frame, and
 * nothing at all with reduced motion or on touch screens.
 *
 * @param {React.RefObject<HTMLElement>} ref
 * @param {{ radius?: number, pull?: number, disabled?: boolean }} [options]
 */
import { useEffect } from 'react';

export function useMagnet(ref, { radius = 36, pull = 3, disabled = false } = {}) {
  useEffect(() => {
    const element = ref.current;
    const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!element || disabled || !motionOk || !hasMouse) return undefined;

    let frame = 0;
    let isPulled = false;

    const set = (x, y) => {
      element.style.setProperty('--magnet-x', `${x}px`);
      element.style.setProperty('--magnet-y', `${y}px`);
    };

    function handlePointerMove(event) {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = element.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy);
        if (distance <= radius && distance > 0) {
          const strength = (pull * (1 - distance / radius / 2)) / distance; // stronger when closer
          set(dx * strength, dy * strength);
          isPulled = true;
        } else if (isPulled) {
          set(0, 0);
          isPulled = false;
        }
      });
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(frame);
      set(0, 0);
    };
  }, [ref, radius, pull, disabled]);
}
