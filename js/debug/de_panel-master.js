// → de_panel-master.md#file
// @role: THE BARREL for js/debug/panel-master/. render is the only member that draws; hitTest and getBounds read the SAME constants from pm_metrics so the slider can never drag where it is not drawn

import { LAYOUT } from './panel-master/pm_layout.js';
import { RENDER } from './panel-master/pm_render.js';
import { HIT } from './panel-master/pm_hit.js';

const PARTS = [['LAYOUT', LAYOUT], ['RENDER', RENDER], ['HIT', HIT]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[PanelMasterSlider] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const PanelMasterSlider = _asm;

export default PanelMasterSlider;
