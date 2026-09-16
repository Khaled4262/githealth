/**
 * SettingsMenu — gear icon button that opens a small settings panel.
 * The panel currently holds the backup export; add new settings as sections.
 *
 * Accessibility:
 *   - The button reports its state with aria-expanded.
 *   - Opening moves focus into the panel; Escape closes it and returns focus to the button.
 *   - Clicking anywhere outside closes it.
 *
 * @param {{ lockedDays: Set<string> }} props
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { DownloadIcon, SettingsIcon } from '../Icons/Icons.jsx';
import { downloadBackup } from '../../utils/storage.js';
import { pluralize } from '../../utils/text.js';
import './SettingsMenu.css';

export default function SettingsMenu({ lockedDays }) {
  const panelId = useId();
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const close = useCallback(({ returnFocus = true } = {}) => {
    setIsOpen(false);
    setStatusMessage(null);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // While open: focus the panel, and listen for outside clicks and Escape.
  useEffect(() => {
    if (!isOpen) return undefined;

    panelRef.current?.focus();

    function handlePointerDown(event) {
      if (!containerRef.current.contains(event.target)) close({ returnFocus: false });
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') close();
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, close]);

  function handleExport() {
    downloadBackup(lockedDays);
    setStatusMessage(`Downloaded ${pluralize(lockedDays.size, 'day')}.`);
  }

  return (
    <div className="settings-menu" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-button"
        aria-label="Settings"
        title="Settings"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => (isOpen ? close() : setIsOpen(true))}
      >
        <SettingsIcon width={18} height={18} />
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          className="settings-menu__panel"
          role="dialog"
          aria-label="Settings"
          tabIndex={-1}
        >
          <h2 className="settings-menu__title">Settings</h2>

          <section className="settings-menu__section">
            <h3 className="settings-menu__label">Backup</h3>
            <p className="settings-menu__description">
              Download a copy of your locked-in days as a JSON file.
            </p>
            <button type="button" className="button settings-menu__action" onClick={handleExport}>
              <DownloadIcon />
              Export backup
            </button>
            {statusMessage && (
              <p className="settings-menu__status" role="status">
                {statusMessage}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
