// → ma_gui-menubar.md#file
// @role: THE TOP BAR of the GUI editor — tabs dropping grouped menus. A menubar and not more satellites because the sat ring answers what ONE widget can do; this answers what the DOCUMENT can do

import { STATE } from './menubar/mb_state.js';
import { MODEL } from './menubar/mb_model.js';
import { MOUNT } from './menubar/mb_mount.js';
import { FILL } from './menubar/mb_fill.js';
import { HOTKEYS } from './menubar/mb_hotkeys.js';
import { BIND } from './menubar/mb_bind.js';

const PARTS = [
  ['STATE', STATE], ['MODEL', MODEL], ['MOUNT', MOUNT],
  ['FILL', FILL], ['HOTKEYS', HOTKEYS], ['BIND', BIND],
];

const _seen = new Map();
const _asm = {};
for (const [name, part] of PARTS) {
  for (const key of Object.keys(part)) {
    if (_seen.has(key)) throw new Error(`[GuiMenubar] duplicate member "${key}": ${_seen.get(key)} and ${name}`);
    _seen.set(key, name);
  }
  Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
}

export const GuiMenubar = _asm;

if (typeof window !== 'undefined') window._GuiMenubar = GuiMenubar;

export default GuiMenubar;
