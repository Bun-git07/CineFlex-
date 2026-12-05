// ============================================================================
// CineFlex — Pure JavaScript Entry Point (HTML5 + CSS3 + Vanilla JS)
// ============================================================================

import './styles.css';
import { initCineFlex } from './app.js';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initCineFlex());
} else {
  initCineFlex();
}
