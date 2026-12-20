/**
 * PrivacyDialog — the "Privacy & terms" button in Settings > More, and the
 * box it opens.
 *
 * The box grows out of the button: it starts at the button's exact size and
 * place and expands into a centred square; Done (or Escape, or a click on the
 * backdrop) shrinks it back into the button before it closes. With reduced
 * motion it simply appears and disappears.
 *
 * Built on the native <dialog> (focus trap, returns focus to the button).
 */
import { useRef, useState } from 'react';
import { PrivacyTerms } from './PrivacyNotice.jsx';
import { ShieldIcon } from '../Icons/Icons.jsx';

const MORPH_MS = 280;
const EASING = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The transform that makes the dialog (at its final place) sit exactly over the button. */
function transformFromButton(button, dialog) {
  const from = button.getBoundingClientRect();
  const to = dialog.getBoundingClientRect();
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`;
}

export default function PrivacyDialog() {
  const buttonRef = useRef(null);
  const dialogRef = useRef(null);
  const [isClosing, setIsClosing] = useState(false);

  function open() {
    const dialog = dialogRef.current;
    dialog.showModal();
    dialog.querySelector('.privacy-dialog__body').scrollTop = 0;
    if (prefersReducedMotion()) return;
    dialog.animate(
      [
        { transform: transformFromButton(buttonRef.current, dialog), borderRadius: '24px' },
        { transform: 'none' },
      ],
      { duration: MORPH_MS, easing: EASING },
    );
    // The text fades in once the box has mostly grown, so it is never seen squashed.
    dialog
      .querySelector('.privacy-dialog__inner')
      .animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: MORPH_MS + 80 });
  }

  function close() {
    const dialog = dialogRef.current;
    if (!dialog.open || isClosing) return;
    if (prefersReducedMotion()) {
      dialog.close();
      return;
    }
    setIsClosing(true);
    dialog.querySelector('.privacy-dialog__inner').animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: MORPH_MS / 2,
      fill: 'forwards',
    });
    const shrink = dialog.animate(
      [{ transform: 'none' }, { transform: transformFromButton(buttonRef.current, dialog) }],
      {
        duration: MORPH_MS,
        easing: EASING,
        fill: 'forwards',
      },
    );
    shrink.onfinish = () => {
      dialog.close();
      dialog.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
      setIsClosing(false);
    };
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="button settings-menu__action privacy-dialog__open"
        aria-haspopup="dialog"
        onClick={open}
      >
        <ShieldIcon />
        Privacy &amp; terms
      </button>

      <dialog
        ref={dialogRef}
        className={`privacy-dialog${isClosing ? ' privacy-dialog--closing' : ''}`}
        aria-labelledby="privacy-dialog-title"
        onCancel={(event) => {
          event.preventDefault(); // shrink back first
          close();
        }}
        onKeyDown={(event) => {
          // Keep Escape from also closing the Settings panel underneath.
          if (event.key === 'Escape') event.stopPropagation();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close(); // backdrop click
        }}
      >
        <div className="privacy-dialog__inner">
          <h2 id="privacy-dialog-title" className="privacy-dialog__title">
            Privacy &amp; terms
          </h2>
          <div className="privacy-dialog__body privacy-notice__body" tabIndex={0}>
            <PrivacyTerms />
          </div>
          <button type="button" className="button privacy-dialog__done" onClick={close}>
            Done
          </button>
        </div>
      </dialog>
    </>
  );
}
