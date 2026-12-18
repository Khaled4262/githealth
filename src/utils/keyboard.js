/** Keyboard helpers shared by the command palette and its hints. */

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** How the palette shortcut is written for this platform. */
export const PALETTE_SHORTCUT = isMac ? '⌘ K' : 'Ctrl K';

/** True for Ctrl+K (or Cmd+K on a Mac). */
export function isPaletteShortcut(event) {
  return (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k';
}
