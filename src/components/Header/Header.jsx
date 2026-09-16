/**
 * Header — app name, tagline, and the icon buttons (settings + theme toggle).
 *
 * @param {Object} props
 * @param {'light' | 'dark'} props.theme
 * @param {() => void} props.onToggleTheme
 * @param {Set<string>} props.lockedDays  Passed through to the settings panel for exporting.
 */
import LogoMark from '../LogoMark/LogoMark.jsx';
import SettingsMenu from '../SettingsMenu/SettingsMenu.jsx';
import ThemeToggle from '../ThemeToggle/ThemeToggle.jsx';
import './Header.css';

export default function Header({ theme, onToggleTheme, lockedDays }) {
  return (
    <header className="header">
      <div className="header__brand">
        <LogoMark />
        <div>
          <h1 className="header__title">GitHealth</h1>
          <p className="header__tagline">Track the days you&apos;re locked in.</p>
        </div>
      </div>

      <div className="header__actions">
        <SettingsMenu lockedDays={lockedDays} />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
