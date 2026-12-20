import { createHash } from 'node:crypto';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import pkg from './package.json' with { type: 'json' };

/**
 * Adds a strict Content Security Policy to the built index.html.
 *
 * Only our own files may run or load. The one inline script (the theme set
 * before first paint) is allowed by its exact SHA-256 hash, so any other
 * injected inline script is blocked. Build-only: the dev server injects its
 * own scripts for hot reload.
 */
function contentSecurityPolicy() {
  return {
    name: 'githealth-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
        );
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${hashes.join(' ')}`.trim(),
          "style-src 'self'",
          "img-src 'self' data: blob:",
          "font-src 'self'",
          // Weather only (see src/utils/weather.js); nothing else may be contacted.
          "connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com",
          "object-src 'none'",
          "base-uri 'none'",
          "form-action 'none'",
        ].join('; ');
        return html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
        );
      },
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [react(), contentSecurityPolicy()],
});
