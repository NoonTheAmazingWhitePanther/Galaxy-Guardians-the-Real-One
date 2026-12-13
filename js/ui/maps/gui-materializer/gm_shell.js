// → gm_shell.md#file
// @role: the materializer itself — live flag, init, page resolution. A part of GuiMaterializer, assembled by the barrel
import { InAims } from '../../../input/in_aims.js';
import { SelectionTool } from '../../../input/in_selection-tool.js';
import { AimsProfiles } from '../../../input/maps/static/ma_aims-profiles.js';
import { GuiEditor } from '../ma_html-gui-editor.js';
import { GuiModeMap } from '../ma_html-gui-mode.js';
import { BASE_TWIN, LIVE_KEY, STAND_DOWN } from './gm_util.js';
import { FreePages, pageIdFor } from '../ma_page-contexts.js';

export const shell = {
  live: false,

  _root: null,

  _pageId: null,

  _timer: null,

  init() {
    if (typeof document === 'undefined' || this._root) return;
    // → gm_shell.md#init
    this.live = true;
    try { localStorage.removeItem(LIVE_KEY); } catch (_) {}
    const root = document.createElement('div');
    root.id = 'gg-gui-live';
    root.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none;';
    document.body.appendChild(root);
    this._root = root;

    this._veil = document.getElementById('gg-loading-veil') || null;

    this._timer = setInterval(() => this._tick(), 300);
    this._viewTimer = setInterval(() => this._viewTick(), 25);
    this._applyBaseVisibility();
    console.log('[Materializer] THE ONE WAY — grid GUI live; base buttons are a hidden safety reserve');
  },

  setLive(on) {
    this.live = !!on;    // → gm_shell.md#setlive
    this._applyBaseVisibility();
    this._pageId = null;
    this._tick();
  },

  // → gm_shell.md#shell

  relayout() {
    if (!this._root) return;
    this._pageId = null;
    this._tick();
  },

  failsafe(err) {
    console.error('[Materializer] FAILSAFE — reviving base buttons:', err?.stack || err?.message || err);
    try { this.setLive(false); } catch (_) {}
    if (this._root) this._root.innerHTML = '';
  },

  _strikes: 0,

  _applyBaseVisibility() {
    // → gm_shell.md#applybasevisibility
    const layout = (this.live && this._pageId) ? (GuiEditor.layouts[this._pageId] || null) : null;
    const twinOn = (fam) => !!layout && Object.values(layout).some(
      (w) => w && (w.id === fam || String(w.id).startsWith(fam + '.')));
    for (const id of Object.keys(BASE_TWIN)) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.classList.add('gg-tween');
      el.classList.toggle('gg-hidden', twinOn(BASE_TWIN[id]));
    }
  },

  // → gm_shell.md#resolvecontext
  // WHICH CONTEXT THE WORLD IS IN. This is the only thing the materializer still
  // decides by hand, and it is the only thing it should: it reads live state
  // (GuiModeMap, SelectionTool, InAims) that the context table deliberately does
  // not import. It answers a context and a mode key and stops there — which page
  // those two name is not its business.
  _resolveContext() {
    const mode = GuiModeMap.mode;
    if (!mode || STAND_DOWN.has(mode)) return null;
    if (mode === 'CONSOLE') return { context: 'debug', modeKey: 'console' };
    if (mode === 'STATISTICS') return { context: 'debug', modeKey: 'stats' };
    if (mode === 'PANEL' || mode === 'PANEL_EDITING' || mode === 'PANEL_CONNECTIONS') return { context: 'debug', modeKey: 'panels' };
    if (mode === 'PAINTING') return { context: 'painting', modeKey: null };
    if (mode === 'SELECTION') return { context: 'selection', modeKey: SelectionTool.mode || null };
    if (InAims.enabled) return { context: 'inaims', modeKey: AimsProfiles.active?.id || null };
    return { context: 'global', modeKey: null };
  },

  // → gm_shell.md#resolvepage
  // A CONTEXT OWNS THE SCREEN AND A MODE NEVER DOES. The mode names a page
  // inside a context; when that page is gone, or was never there, the fall is to
  // THAT context's Default and not to a global one. The ladder this replaced
  // handed an unrecognised aims profile the `normal` page, which is the global
  // context's screen appearing while InAims is on.
  //
  // A HELD-OPEN FREE PAGE WINS. It is bound to no mode, so nothing about a mode
  // change is an argument for taking it off screen — the user asked for it by
  // name and closes it the same way. It still stands down for STARTUP, GUI_EDIT
  // and the rest: those are not modes competing for the screen, they are the
  // screen being unavailable.
  _resolvePage() {
    const here = this._resolveContext();
    if (!here) return null;
    const free = FreePages.active;
    if (free) return free;
    return pageIdFor(here.context, here.modeKey);
  },

  get debugInfo() {
    const kids = this._root ? Array.from(this._root.children) : [];
    const liveVals = kids.filter(w => { const id = w.dataset.mid || ''; return id.startsWith('stat:') || id === 'updates' || id.startsWith('knob:'); });
    return { live: this.live, page: this._pageId, widgets: kids.length,
             refreshing: liveVals.length,
             rates: liveVals.map(w => `${w.dataset.mid}@${w.dataset.viewt}ms`).join(' \u00b7 ') || '\u2014' };
  },
};
