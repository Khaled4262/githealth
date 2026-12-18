/**
 * Entry point for the extension's full tracker page (tracker.html).
 * Renders the exact same <App /> as the web version, but as an extension page,
 * so it shares its data with the toolbar popup.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/fonts.css';
import '../styles/tokens.css';
import '../styles/base.css';
import App from '../App.jsx';
import { getInitialTheme } from '../hooks/useTheme.js';

document.documentElement.dataset.theme = getInitialTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
