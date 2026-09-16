/**
 * Build config for the browser extension (Edge / Chrome, Manifest V3).
 *
 *   npm run build:extension   →   dist-extension/  (load this folder in the browser)
 *
 * Two pages are built from src/extension/:
 *   - popup.html    the toolbar widget
 *   - tracker.html  the full app, opened from the popup
 * Both are pages of the same extension, so they share one localStorage.
 *
 * Files in src/extension/public/ (manifest.json, icons) are copied into the output as-is.
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  root: fromRoot('./src/extension'),
  base: './', // extension pages load assets with relative paths
  build: {
    outDir: fromRoot('./dist-extension'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: fromRoot('./src/extension/popup.html'),
        tracker: fromRoot('./src/extension/tracker.html'),
      },
    },
  },
});
