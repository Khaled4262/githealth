/**
 * Header — the top bar: the app name on the left; on the right the theme
 * toggle, then settings, then the command palette button (Ctrl K) at the far right.
 *
 * @param {Object} props
 * @param {'light' | 'dark'} props.theme
 * @param {(theme: 'light' | 'dark') => void} props.onChangeTheme
 * @param {Set<string>} props.lockedDays  Passed through to the settings panel for exporting.
 * @param {(dateKeys: string[], replace: boolean) => void} props.onImportDays  Passed through for importing a backup.
 * @param {ReturnType<typeof import('../../hooks/useLifts.js').useLifts>} props.lifts  For the PR settings.
 * @param {ReturnType<typeof import('../../hooks/usePhotos.js').usePhotos>} props.photos  For the photos setting.
 * @param {ReturnType<typeof import('../../utils/preferences.js').defaultPreferences>} props.preferences
 * @param {(changes: object) => void} props.onChangePreferences
 * @param {() => void} props.onShowTutorial
 * @param {() => void} props.onOpenPalette
 */
import SettingsMenu from '../SettingsMenu/SettingsMenu.jsx';
import ThemeToggle from '../ThemeToggle/ThemeToggle.jsx';
import { PALETTE_SHORTCUT } from '../../utils/keyboard.js';
import './Header.css';

export default function Header({
  theme,
  onChangeTheme,
  lockedDays,
  onImportDays,
  lifts,
  photos,
  preferences,
  onChangePreferences,
  onShowTutorial,
  onOpenPalette,
}) {
  return (
    <header className="header">
      <h1 className="header__title">GitHealth</h1>

      <div className="header__actions">
        <ThemeToggle theme={theme} onChange={onChangeTheme} />
        <SettingsMenu
          lockedDays={lockedDays}
          onImportDays={onImportDays}
          lifts={lifts}
          photos={photos}
          preferences={preferences}
          onChangePreferences={onChangePreferences}
          onShowTutorial={onShowTutorial}
        />
        <button
          type="button"
          className="button header__palette"
          onClick={onOpenPalette}
          aria-label={`Open command palette (${PALETTE_SHORTCUT})`}
          title="Command palette"
        >
          <kbd>{PALETTE_SHORTCUT}</kbd>
        </button>
      </div>
    </header>
  );
}
