/**
 * useTheme — light/dark theme handling.
 *
 * - First visit: follows the operating system's preference.
 * - After the user picks one: their choice is remembered.
 *
 * The theme is applied as <html data-theme="light|dark">, and the CSS tokens in
 * styles/tokens.css switch colors based on that attribute. An inline script in
 * index.html applies the same logic before React loads to avoid a color flash.
 */
import { useCallback, useLayoutEffect, useState } from 'react';
import { THEME_STORAGE_KEY } from '../constants.js';

/** The saved theme, or the operating system's preference if none is saved. */
export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // localStorage unavailable — fall through to the system preference.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [chosenTheme, setTheme] = useState(getInitialTheme);
  const [previewTheme, setPreviewTheme] = useState(null);
  const theme = previewTheme ?? chosenTheme;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  /** Switches to `nextTheme` and remembers the choice. */
  const chooseTheme = useCallback((nextTheme) => {
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Not critical: the theme still switches for this visit.
    }
  }, []);

  const toggleTheme = useCallback(
    () => chooseTheme(theme === 'dark' ? 'light' : 'dark'),
    [theme, chooseTheme],
  );

  return { theme, setTheme: chooseTheme, toggleTheme, setPreviewTheme };
}
