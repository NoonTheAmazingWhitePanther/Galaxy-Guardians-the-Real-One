// → ma_html-gui-editor.md#file
// @role: THE GUI EDITOR, the 4th debug face — one page per mode, the real grid drawn visible, every cell tap and long-press a declared law. HTML is the Common, so owning its grid from inside the sim is higher ground

import { shell } from './gui-editor/ge_shell.js';
import { knobtick } from './gui-editor/ge_knobtick.js';
import { debugpos } from './gui-editor/ge_debugpos.js';
import { layout } from './gui-editor/ge_layout.js';
import { grid } from './gui-editor/ge_grid.js';
import { render } from './gui-editor/ge_render.js';
import { widgets } from './gui-editor/ge_widgets.js';
import { fit } from './gui-editor/ge_fit.js';
import { sats } from './gui-editor/ge_sats.js';
import { pin } from './gui-editor/ge_pin.js';
import { io } from './gui-editor/ge_io.js';
import { drop } from './gui-editor/ge_drop.js';

// → ma_html-gui-editor.md#parts
const PARTS = [shell, knobtick, debugpos, layout, grid, render, widgets, fit, sats, pin, io, drop];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`GuiEditor: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → ma_html-gui-editor.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const GuiEditor = _asm;

// → ma_html-gui-editor.md#window-door
// PUBLISHED ON WINDOW BECAUSE A CALLER ALREADY ASSUMED IT WAS. ai_gui.js reads
// window._GuiEditor and has been printing "(GuiEditor not exposed on
// window._GuiEditor)" for as long as that branch has existed — a dead else
// nobody read, because the only way to see it was to run the verb.
//
// The Piano pad needs the same door. Reaching the editor by static import would
// take the droplist through de_router and into the pre-existing gv_overrides /
// gv_render-path cycle; dl_system reaches everything else it touches —
// _FpsPiano, _AiConsole, _CheckList — through window already. Published on the
// barrel and not on a part, because the barrel is where the object becomes
// whole and a part would publish something half-assembled.
if (typeof window !== 'undefined') window._GuiEditor = GuiEditor;

export default GuiEditor;
