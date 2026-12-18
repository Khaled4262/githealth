/**
 * Entry point for the extension's toolbar popup (popup.html).
 * Applies the theme before the first render so the popup doesn't flash.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/fonts.css';
import '../styles/tokens.css';
import '../styles/base.css';
import PopupApp from './PopupApp.jsx';
import { getInitialTheme } from '../hooks/useTheme.js';
import './popup.css';

document.documentElement.dataset.theme = getInitialTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PopupApp />
  </StrictMode>,
);
