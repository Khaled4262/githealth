/**
 * SettingsMenu — gear icon button that opens the settings panel.
 *
 * Sections: "Add PR" (expands in place), the Drill Sergeant (runner) right
 * under it, photos, the weather city, and under "More": Getting started, backup
 * import and export (days and PRs), privacy and terms, and hold-to-delete for
 * everything saved on this device. PRs can only be changed
 * here; the PR cube on the dashboard just shows them.
 *
 * Scrolling past either end of the panel stretches it a little and it springs
 * back (see useRubberBand). Opening the app at #weather opens the panel with
 * the city box focused (the popup links there).
 *
 * The gear's centre is "magnetic": when the pointer comes within a few pixels
 * of the button, the small circle leans toward it (see useMagnet).
 *
 * Accessibility:
 *   - The button reports its state with aria-expanded.
 *   - Opening moves focus into the panel; Escape closes it and returns focus to the button.
 *   - Clicking anywhere outside closes it.
 *
 * @param {Object} props
 * @param {Set<string>} props.lockedDays
 * @param {(dateKeys: string[], replace: boolean) => void} props.onImportDays  Restores days from a backup file.
 * @param {ReturnType<typeof import('../../hooks/useLifts.js').useLifts>} props.lifts
 * @param {ReturnType<typeof import('../../hooks/usePhotos.js').usePhotos>} props.photos
 * @param {ReturnType<typeof import('../../utils/preferences.js').defaultPreferences>} props.preferences
 * @param {(changes: object) => void} props.onChangePreferences
 * @param {() => void} props.onShowTutorial
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import HoldButton from '../HoldButton/HoldButton.jsx';
import AddPrSection from './AddPrSection.jsx';
import PhotosSection from './PhotosSection.jsx';
import PrivacyDialog from './PrivacyDialog.jsx';
import RunnerSection from './RunnerSection.jsx';
import WeatherSection from './WeatherSection.jsx';
import {
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  SettingsIcon,
  TrashIcon,
  UploadIcon,
} from '../Icons/Icons.jsx';
import {
  MAX_IMPORT_BYTES,
  clearAllData,
  downloadBackup,
  parseBackupPrs,
  parseLockedDays,
} from '../../utils/storage.js';
import { WEATHER_SETTINGS_HASH } from '../../constants.js';
import { useMagnet } from '../../hooks/useMagnet.js';
import { useRubberBand } from '../../hooks/useRubberBand.js';
import { toDateKey } from '../../utils/date.js';
import { getLastTwelveMonths } from '../../utils/range.js';
import { pluralize } from '../../utils/text.js';
import './SettingsMenu.css';

export default function SettingsMenu({
  lockedDays,
  onImportDays,
  lifts,
  photos,
  preferences,
  onChangePreferences,
  onShowTutorial,
}) {
  const panelId = useId();
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const fileInputRef = useRef(null);

  // Opened from the popup's "Set your city" link: start open, on the city box.
  const openedForCityRef = useRef(window.location.hash === WEATHER_SETTINGS_HASH);
  const [isOpen, setIsOpen] = useState(openedForCityRef.current);
  const [statusMessage, setStatusMessage] = useState(null);
  const [prImportVersion, setPrImportVersion] = useState(0);
  const [replaceDays, setReplaceDays] = useState(false);
  const [importMessage, setImportMessage] = useState(null); // { text, isError } | null
  useMagnet(buttonRef, { disabled: isOpen });
  useRubberBand(panelRef, contentRef, isOpen);

  const close = useCallback(({ returnFocus = true } = {}) => {
    setIsOpen(false);
    openedForCityRef.current = false;
    setStatusMessage(null);
    setImportMessage(null);
    setReplaceDays(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // While open: focus the panel, and listen for outside clicks and Escape.
  useEffect(() => {
    if (!isOpen) return undefined;

    if (openedForCityRef.current) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      const cityInput = panelRef.current?.querySelector('.weather-settings__input');
      cityInput?.scrollIntoView({ block: 'center' });
      cityInput?.focus();
    } else {
      panelRef.current?.focus();
    }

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

  async function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ''; // let the same file be picked again later
    if (!file) return;

    setReplaceDays(false);
    try {
      if (file.size > MAX_IMPORT_BYTES)
        throw new Error('The file is larger than 1 MB, so it is not a GitHealth backup.');
      const text = await file.text();
      const { days, skippedCount } = parseLockedDays(text);
      const prs = parseBackupPrs(text);
      if (!days.length && !prs) throw new Error('No valid days or PRs found.');
      if (replaceDays && (!days.length || skippedCount)) {
        throw new Error('Replacing days requires a nonempty list of valid, unique dates.');
      }
      const added = days.filter((day) => !lockedDays.has(day)).length;
      const removed = replaceDays ? lockedDays.size + added - days.length : 0;
      const changedPrs = prs && JSON.stringify(prs) !== JSON.stringify(lifts.liftData);
      if (added || removed) onImportDays(days, replaceDays);
      if (changedPrs) {
        lifts.replaceLiftData(prs);
        setPrImportVersion((version) => version + 1);
      }

      const range = getLastTwelveMonths(new Date());
      const start = toDateKey(range.start);
      const end = toDateKey(range.end);
      const outside = days.filter((day) => day < start || day > end).length;
      const summary = [];
      if (added || removed) summary.push(`Added ${added} days, removed ${removed}.`);
      else if (days.length) summary.push(`All ${days.length} dates already saved.`);
      if (outside) summary.push(`Outside the current calendar: ${outside}.`);
      if (changedPrs) summary.push('PRs restored.');
      if (!added && !removed && !changedPrs) summary.unshift('No changes.');
      if (skippedCount) summary.push(`Skipped ${skippedCount} invalid or duplicate entries.`);
      setImportMessage({
        text: summary.join(' '),
        isError: false,
      });
    } catch (error) {
      setImportMessage({ text: `Couldn't import that file. ${error.message}`, isError: true });
    }
  }

  function handleDeleteAll() {
    clearAllData();
    window.location.reload(); // start fresh, with every hook reading empty storage
  }

  function handleExport() {
    downloadBackup(lockedDays, lifts.liftData);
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
        <SettingsIcon width={18} height={18} className="settings-menu__gear" />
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
          <div ref={contentRef} className="settings-menu__content">
            <h2 className="settings-menu__title">Settings</h2>

            <AddPrSection key={prImportVersion} lifts={lifts} />
            <RunnerSection
              position={preferences.runnerPosition}
              onChange={(runnerPosition) => onChangePreferences({ runnerPosition })}
            />
            <PhotosSection
              photos={photos}
              autoplay={preferences.photoAutoplay}
              onChangeAutoplay={(photoAutoplay) => onChangePreferences({ photoAutoplay })}
            />
            <WeatherSection preferences={preferences} onChange={onChangePreferences} />

            <details className="settings-menu__more">
              <summary className="settings-menu__more-toggle">
                More
                <ChevronDownIcon className="settings-menu__more-icon" />
              </summary>
              <div className="settings-menu__more-body">
                <button
                  type="button"
                  className="button settings-menu__action settings-menu__action--first"
                  onClick={() => {
                    close({ returnFocus: false });
                    onShowTutorial();
                  }}
                >
                  Getting started
                </button>

                <h3 className="settings-menu__label settings-menu__label--spaced">Backup</h3>
                <p className="settings-menu__description">
                  Import adds missing dates and restores PRs if included.
                </p>
                <input
                  type="checkbox"
                  id={panelId + '-replace'}
                  checked={replaceDays}
                  onChange={(event) => setReplaceDays(event.target.checked)}
                />
                <label className="settings-menu__description" htmlFor={panelId + '-replace'}>
                  Replace days on next import (removes dates missing from the file)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="visually-hidden"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={handleImportFile}
                />
                <button
                  type="button"
                  className="button settings-menu__action"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadIcon />
                  Import JSON file
                </button>
                {importMessage && (
                  <p
                    className={`settings-menu__status${importMessage.isError ? ' settings-menu__status--error' : ''}`}
                    role={importMessage.isError ? 'alert' : 'status'}
                  >
                    {importMessage.text}
                  </p>
                )}
                <HoldButton className="settings-menu__action" onConfirm={handleExport}>
                  <span
                    className={`icon-morph${statusMessage ? ' icon-morph--done' : ''}`}
                    aria-hidden="true"
                  >
                    <DownloadIcon className="icon-morph__from" />
                    <CheckIcon className="icon-morph__to" />
                  </span>
                  {statusMessage ? 'Exported' : 'Hold to export'}
                </HoldButton>
                {statusMessage && (
                  <p className="settings-menu__status" role="status">
                    {statusMessage}
                  </p>
                )}

                <PrivacyDialog />

                <HoldButton className="settings-menu__action hold-button--danger" onConfirm={handleDeleteAll}>
                  <TrashIcon />
                  Hold to delete from this device
                </HoldButton>
                <p className="settings-menu__description">
                  Deletes your days, PRs, photos and settings from this browser. Export a backup first if you
                  want to keep them.
                </p>
                <p className="settings-menu__description settings-menu__version">
                  GitHealth v{__APP_VERSION__}
                </p>
              </div>
            </details>
          </div>
        </div>
      )}
    </div>
  );
}
