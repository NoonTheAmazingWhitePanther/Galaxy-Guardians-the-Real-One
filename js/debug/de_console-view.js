// → de_console-view.md#file
// @role: THE BARREL for js/debug/console-view/. A DOM overlay on purpose — real backdrop-filter glass, a native input, native scroll — but every row wraps the SAME Governor the canvas panels build from

import { shell } from './console-view/cv_shell.js';
import { rows } from './console-view/cv_rows.js';
import { slider } from './console-view/cv_slider.js';
import { master } from './console-view/cv_master.js';
import { sync } from './console-view/cv_sync.js';

// → de_console-view.md#parts
const PARTS = [shell, rows, slider, master, sync];

const _seen = new Set();
for (const part of PARTS) {
  for (const k of Object.keys(part)) {
    if (_seen.has(k)) throw new Error(`ConsoleView: '${k}' defined in two parts`);
    _seen.add(k);
  }
}

// → de_console-view.md#asm
const _asm = {};
for (const part of PARTS) Object.defineProperties(_asm, Object.getOwnPropertyDescriptors(part));
export const ConsoleView = _asm;

export default ConsoleView;
