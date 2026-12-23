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
import { prefersReducedMotion } from '../utils/motion.js';

export function useMagnet(ref, { radius = 36, pull = 3, disabled = false } = {}) {
  useEffect(() => {
    const element = ref.current;
    const motionOk = !prefersReducedMotion();
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!element || disabled || !motionOk || !hasMouse) return undefined;

    let frame = 0;
    let isPulled = false;
    let pointer = null; // latest pointer position; read when the frame runs

    const set = (x, y) => {
      element.style.setProperty('--magnet-x', `${x}px`);
      element.style.setProperty('--magnet-y', `${y}px`);
    };

    const release = () => {
      if (isPulled) set(0, 0);
      isPulled = false;
    };

    function update() {
      frame = 0;
      if (!pointer) return release();
      const box = element.getBoundingClientRect();
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);
      if (distance > radius || distance === 0) return release();
      const strength = (pull * (1 - distance / radius / 2)) / distance; // stronger when closer
      set(dx * strength, dy * strength);
      isPulled = true;
    }

    // Always use the latest position: an earlier version used the first event
    // of each frame, so a quick exit could leave the circle stuck off-centre.
    function handlePointerMove(event) {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    }

    // Pointer left the page or the window lost focus: snap back to centre.
    function handleLeave() {
      pointer = null;
      if (!frame) frame = requestAnimationFrame(update);
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handleLeave);
    window.addEventListener('blur', handleLeave);
    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
      cancelAnimationFrame(frame);
      set(0, 0);
    };
  }, [ref, radius, pull, disabled]);
}
