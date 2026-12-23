/**
 * DeletedNotice — shown once, right after "Hold to delete from this device",
 * so the wipe is confirmed instead of the app simply looking new. It also says
 * what the delete can't reach. The Getting started tour waits for the next visit.
 *
 * @param {{ isOpen: boolean, onClose: () => void }} props
 */
import { useLayoutEffect, useRef } from 'react';
import { TrashIcon } from '../Icons/Icons.jsx';
import './DeletedNotice.css';

export default function DeletedNotice({ isOpen, onClose }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="deleted-notice"
      aria-labelledby="deleted-notice-title"
      onClose={onClose}
    >
      <TrashIcon width={28} height={28} className="deleted-notice__icon" />
      <h2 id="deleted-notice-title" className="deleted-notice__title">
        Everything is deleted
      </h2>
      <p className="deleted-notice__text">
        Your days, PRs, photos, weather city and settings are gone from this browser. This can&apos;t be
        undone.
      </p>
      <p className="deleted-notice__text deleted-notice__text--muted">
        Not touched: backup files you downloaded, and GitHealth&apos;s copy in the other place you use it (the
        browser extension and the web version keep separate data).
      </p>
      <button
        type="button"
        className="button deleted-notice__ok"
        autoFocus
        onClick={() => dialogRef.current.close()}
      >
        OK
      </button>
    </dialog>
  );
}
