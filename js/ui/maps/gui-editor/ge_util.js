// → ge_util.md#file
// @role: the editor's shared constants and helpers, lifted verbatim. A part of GuiEditor, assembled by the barrel

import { InDroplist } from '../../../input/in_droplist.js';
import { SunSpread } from '../../ui_sun-spread.js';
import { KnobList } from '../ma_knob-list.js';
import { GuiMaterializer } from '../ma_gui-materializer.js';
import { GuiMenubar } from '../ma_gui-menubar.js';
import { WorkWheel } from '../../../debug/de_work-wheel.js';
import { PanelPort } from '../ma_panel-port.js';
import { VirtualKeyboard, KEY_ROWS, KEY_ORDER } from '../../../input/in_virtual-keyboard.js';

export const LS_KEY = 'gg-gui-layouts-v1';

// → ge_util.md#orientof
export const _orientOf = () => ((typeof window !== 'undefined' && window.innerWidth >= window.innerHeight) ? 'L' : 'P');
export const K_LAYOUTS  = (o) => `${LS_KEY}:${o}`;
export const K_DEBUGPOS = (o) => `${LS_KEY}:${o}:debugpos`;
export const K_COLS     = (o) => `${LS_KEY}:${o}:cols`;
export const MIGRATED_KEY = LS_KEY + ':orientsplit';

// → ge_util.md#migratetoorientedbooks
export function _migrateToOrientedBooks() {
  try {
    if (localStorage.getItem(MIGRATED_KEY)) return;
    const oldL = localStorage.getItem(LS_KEY);
    const oldD = localStorage.getItem(LS_KEY + ':debugpos');
    const oldC = localStorage.getItem(LS_KEY + ':cols');
    if (oldL != null && localStorage.getItem(K_LAYOUTS('P')) == null) localStorage.setItem(K_LAYOUTS('P'), oldL);
    if (oldD != null && localStorage.getItem(K_DEBUGPOS('P')) == null) localStorage.setItem(K_DEBUGPOS('P'), oldD);
    if (oldC != null && localStorage.getItem(K_COLS('P')) == null) localStorage.setItem(K_COLS('P'), oldC);
    localStorage.setItem(MIGRATED_KEY, '1');
    console.log('[GuiEditor] ORIENTATION LAW \u2014 legacy layout book adopted as PORTRAIT; landscape starts from defaults');
  } catch (_) {}
}

import { LONG_PRESS_MS } from '../../../buttons/bu_button-registry.js';
export const LONG_MS = LONG_PRESS_MS;    // → ge_util.md#long-ms
export const SIZES = [1, 2, 4];                  // → ge_util.md#sizes
// → ge_util.md#view-ms-default
export const VIEW_MS_DEFAULT = 100;
export const VIEW_MS_MIN = 25, VIEW_MS_MAX = 250;
export const VIEW_RATES = [25, 50, 100, 150, 200, 250];
// → ge_util.md#permanentids
export const _permanentIds = () => InDroplist.list().filter(e => e.permanent).map(e => e.id);

// → ge_util.md#pages
// THE BOOK MOVED AND THIS IS THE DOOR TO IT. PAGES is declared once, in
// ma_page-contexts.js, where each page states its context and its role. It is
// re-exported here unchanged so ge_shell, ge_layout and ge_render keep importing
// it from the same place they always did — one producer, one signature, and no
// second copy to drift (ru_08).
export { PAGES } from '../ma_page-contexts.js';

export const _cellKey = (c, r) => `${c},${r}`;
