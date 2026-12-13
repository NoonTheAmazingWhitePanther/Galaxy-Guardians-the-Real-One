// → gm_util.md#file
// @role: the materializer's shared constants and helpers, lifted verbatim

import { GuiEditor } from '../ma_html-gui-editor.js';
import { GuiModeMap } from '../ma_html-gui-mode.js';
import { InDroplist, syncDebugDial } from '../../../input/in_droplist.js';
import { LONG_PRESS_MS } from '../../../buttons/bu_button-registry.js';
import { KnobList } from '../ma_knob-list.js';
import { SelectionTool } from '../../../input/in_selection-tool.js';
import { InAims } from '../../../input/in_aims.js';
import { AimsProfiles } from '../../../input/maps/static/ma_aims-profiles.js';
import { WorkWheel } from '../../../debug/de_work-wheel.js';
import { PanelPort } from '../ma_panel-port.js';
import { VirtualKeyboard } from '../../../input/in_virtual-keyboard.js';
import { KeyHealth } from '../../../input/in_key-health.js';

export const LIVE_KEY = 'gg-gui-live-v1';
// → gm_util.md#base-twin
export const BASE_TWIN = {
  'debug-btn':     'debug',
  'pan-pad':       'pan',
  'selection-btn': 'selection',
  'aims-btn':      'aims',
  'painting-btn':  'painting',
  'info-btn':      'info',
  'zoom-bar':      'zoom',
};
export const STAND_DOWN = new Set(['STARTUP', 'LOADING', 'BENCHMARK', 'RESET', 'FACTORY_DEFAULTS', 'GUI_EDIT']);
// → gm_util.md#page-tables-retired
// SEL_PAGE AND AIMS_PAGE ARE GONE, NOT MOVED. They were a second statement of
// which page a mode names — the first being the page list itself — and the two
// could disagree without anything noticing. That pairing now lives once, in
// ma_page-contexts.js, as each page's own `modeId`, and is read through
// pageIdFor. One producer per signature (ru_08).
