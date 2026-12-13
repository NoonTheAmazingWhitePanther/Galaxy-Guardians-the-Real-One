// → ma_gui-materializer.md#file
// @role: THE MATERIALIZER — the editor's saved layouts rendered as real tappable HTML on the same grid tracks. THE FAILSAFE LAW: base buttons are never deleted, only hidden through the one Fade Law, so BASE can always revive them

import { shell } from './gui-materializer/gm_shell.js';
import { tick } from './gui-materializer/gm_tick.js';
import { widgets } from './gui-materializer/gm_widgets.js';
import { paint } from './gui-materializer/gm_paint.js';

// → ma_gui-materializer.md#parts
const PARTS = [shell, tick, widgets, paint];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`GuiMaterializer: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → ma_gui-materializer.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const GuiMaterializer = _asm;
