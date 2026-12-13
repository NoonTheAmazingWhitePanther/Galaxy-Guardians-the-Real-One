// → ma_html-gui-mode.md#file
// @role: THE GUI MODE MAP — one page, every mode, no scrolling. Every mode re-DRESSES the same page instead of navigating away from it. The HTML file is never edited and never lied to: inline writes only, snapshot-restorable

import { MAP } from './gui-mode/gm_map.js';

export const GuiModeMap = MAP;

if (typeof window !== 'undefined') window._GuiModeMap = GuiModeMap;

export default GuiModeMap;
