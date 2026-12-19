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
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import pkg from './package.json' with { type: 'json' };

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

/**
 * Stamps package.json's version into the built manifest.json, so the version
 * chrome://extensions shows always matches the code you just built.
 */
function syncManifestVersion() {
  return {
    name: 'githealth-manifest-version',
    apply: 'build',
    writeBundle() {
      const file = fromRoot('./dist-extension/manifest.json');
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      manifest.version = pkg.version;
      writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
    },
  };
}

export default defineConfig({
  plugins: [react(), syncManifestVersion()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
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
