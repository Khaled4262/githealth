/**
 * ThemeToggle — icon button that switches between light and dark.
 * Shows the icon of the theme you'll switch *to*.
 * Base look comes from the shared .icon-button class in styles/base.css.
 *
 * @param {{ theme: 'light' | 'dark', onToggle: () => void }} props
 */
import { MoonIcon, SunIcon } from '../Icons/Icons.jsx';
import './ThemeToggle.css';

export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button type="button" className="icon-button theme-toggle" onClick={onToggle} aria-label={label} title={label}>
      {isDark ? <SunIcon width={18} height={18} /> : <MoonIcon width={18} height={18} />}
    </button>
  );
}
