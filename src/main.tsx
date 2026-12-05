// ============================================================================
// CineFlex — Entry Point Bootstrapping Pure Vanilla HTML, CSS & JavaScript
// ============================================================================

import './styles.css';
// @ts-ignore - Pure Vanilla JS module
import { initCineFlex } from './app.js';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initCineFlex());
} else {
  initCineFlex();
}
