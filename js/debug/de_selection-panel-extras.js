// → de_selection-panel-extras.md#file
// @role: the zoom box, eye toggle and vitals ticker of the selection panel — a one-off widget, deliberately outside the generic line system. layout() is the single source for both draw and hitTest

import { STATE } from './selection-extras/se_state.js';
import { UPDATE } from './selection-extras/se_update.js';
import { LAYOUT } from './selection-extras/se_layout.js';
import { DRAW } from './selection-extras/se_draw.js';

const PARTS = [['STATE', STATE], ['UPDATE', UPDATE], ['LAYOUT', LAYOUT], ['DRAW', DRAW]];

const _seenKeys = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seenKeys.has(key)) throw new Error(`[SelectionPanelExtras] duplicate member "${key}": ${_seenKeys.get(key)} and ${name}`);
    _seenKeys.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const SelectionPanelExtras = _asm;

export default SelectionPanelExtras;
