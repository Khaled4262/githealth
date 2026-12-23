/**
 * useRubberBand — an elastic edge for a scrolling box.
 *
 * Scrolling (wheel or touch) past the top or bottom of `scrollRef` pulls
 * `contentRef` a little further, with more resistance the further it goes,
 * and it springs back once you stop. Inside the box nothing else changes:
 * normal scrolling is untouched and only the content's transform is set.
 *
 * Off with reduced motion. Listeners are passive and the transform is applied
 * at most once per frame.
 *
 * @param {React.RefObject<HTMLElement>} scrollRef   The element that scrolls.
 * @param {React.RefObject<HTMLElement>} contentRef  Its inner wrapper, which gets stretched.
 * @param {boolean} active  Attach only while true (e.g. while a panel is open).
 */
import { useEffect } from 'react';
import { prefersReducedMotion } from '../utils/motion.js';

/** The furthest the content can be pulled, in pixels. */
const MAX_PULL_PX = 56;
/** Share of each wheel or finger movement that turns into stretch. */
const PULL_FACTOR = 0.35;
/** Spring back once no wheel event has come for this long. */
const RELEASE_DELAY_MS = 120;
const SPRING_BACK = 'transform 420ms cubic-bezier(0.25, 1.4, 0.5, 1)';

export function useRubberBand(scrollRef, contentRef, active) {
  useEffect(() => {
    const box = scrollRef.current;
    const content = contentRef.current;
    if (!active || !box || !content) return undefined;
    if (prefersReducedMotion()) return undefined;

    let pull = 0; // + pulls the content down (past the top), - pulls it up (past the bottom)
    let frame = 0;
    let releaseTimer = 0;
    let touchY = null;

    const atTop = () => box.scrollTop <= 0;
    const atBottom = () => box.scrollTop + box.clientHeight >= box.scrollHeight - 1;

    function render() {
      frame = 0;
      content.style.transform = pull ? `translateY(${pull.toFixed(1)}px)` : '';
    }

    function stretch(delta) {
      // Resistance grows as the pull nears its limit.
      const resistance = 1 - Math.min(Math.abs(pull) / MAX_PULL_PX, 1);
      const next = Math.max(-MAX_PULL_PX, Math.min(MAX_PULL_PX, pull + delta * PULL_FACTOR * resistance));
      pull = pull && Math.sign(next) !== Math.sign(pull) ? 0 : next; // easing back stops at rest
      content.style.transition = 'none';
      if (!frame) frame = requestAnimationFrame(render);
    }

    function release() {
      if (!pull) return;
      pull = 0;
      content.style.transition = SPRING_BACK;
      if (!frame) frame = requestAnimationFrame(render);
    }

    function handleWheel(event) {
      const delta = -event.deltaY;
      if ((delta > 0 && atTop()) || (delta < 0 && atBottom()) || pull) {
        stretch(delta);
        clearTimeout(releaseTimer);
        releaseTimer = setTimeout(release, RELEASE_DELAY_MS);
      }
    }

    function handleTouchStart(event) {
      touchY = event.touches[0].clientY;
    }

    function handleTouchMove(event) {
      if (touchY === null) return;
      const y = event.touches[0].clientY;
      const delta = y - touchY;
      touchY = y;
      if ((delta > 0 && atTop()) || (delta < 0 && atBottom()) || pull) stretch(delta);
    }

    function handleTouchEnd() {
      touchY = null;
      release();
    }

    box.addEventListener('wheel', handleWheel, { passive: true });
    box.addEventListener('touchstart', handleTouchStart, { passive: true });
    box.addEventListener('touchmove', handleTouchMove, { passive: true });
    box.addEventListener('touchend', handleTouchEnd);
    box.addEventListener('touchcancel', handleTouchEnd);
    return () => {
      box.removeEventListener('wheel', handleWheel);
      box.removeEventListener('touchstart', handleTouchStart);
      box.removeEventListener('touchmove', handleTouchMove);
      box.removeEventListener('touchend', handleTouchEnd);
      box.removeEventListener('touchcancel', handleTouchEnd);
      cancelAnimationFrame(frame);
      clearTimeout(releaseTimer);
      content.style.transform = '';
      content.style.transition = '';
    };
  }, [scrollRef, contentRef, active]);
}
