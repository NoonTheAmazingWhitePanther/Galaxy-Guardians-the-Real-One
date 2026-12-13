// → re_debug-renderer.md#file
// @role: THE BARREL for js/rendering/debug-renderer/. Two offscreen canvases per panel, chrome and data, each with its own dirty flag — one drawImage per panel per rAF
import { DEBUG_STATE } from '../debug/de_state.js';
import { ControlRenderer } from '../debug/de_controls.js';
import { PanelMasterSlider } from '../debug/de_panel-master.js';
import { MasterSliderRenderer } from '../debug/de_master-slider-renderer.js';
import { headerIcons } from '../debug/de_panel-style.js';
import { PanelInfo } from '../debug/de_panel-info.js';
import { SelectionPanelExtras } from '../debug/de_selection-panel-extras.js';
import { StatCharts } from '../debug/de_stat-charts.js';    // → re_debug-renderer.md#parts
import { GraphBake } from '../debug/de_graph-bake.js';

import { SHELL } from './debug-renderer/dg_shell.js';
import { DATA } from './debug-renderer/dg_data.js';
import { MASTER } from './debug-renderer/dg_master.js';

const PARTS = [['SHELL', SHELL], ['DATA', DATA], ['MASTER', MASTER]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[DebugRenderer] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const DebugRenderer = _asm;
