// → cv_sync.md#file
// @role: staying in step with the router. A part of ConsoleView, assembled by the barrel
import { SliderAtlas } from '../de_slider-atlas.js';
import { ConsolePages } from '../maps/ma_console-pages.js';

export const sync = {
  onPageChange() {
    this._buildRows();
    this._updateTabs();
  },

  _updateTabs() {
    if (!this._tabbar) return;
    const active = ConsolePages.allMode ? 'all' : ConsolePages.pageId;
    for (const b of this._tabbar.querySelectorAll('.ctab')) {
      b.classList.toggle('on', b.dataset.id === active);
    }
  },

  toggleMode() {
    // → cv_sync.md#togglemode
    const r = this._router;
    if (!r) return;
    if (!r._consoleMode && !r._statsMode && !r._guiEditMode) {
      r.setConsoleMode?.(true);
    } else if (r._consoleMode) {
      r.setConsoleMode?.(false);
      r.setStatsMode?.(true);
    } else if (r._statsMode) {
      r.setStatsMode?.(false);
      r.setGuiEditMode?.(true);
    } else {
      r.setGuiEditMode?.(false);
    }
    this.sync();
  },

  // → cv_sync.md#sync

  sync() {
    const r = this._router;
    const debugOn = !!r?.masterEnabled;
    const showConsole = debugOn && !!r?._consoleMode;
    if (this._root) this._root.classList.toggle('show', showConsole);

    if (showConsole) {
      this._layout();
      this._refreshOnce();
      if (!this._timer) this._timer = setInterval(() => this._refreshOnce(), 150);
    } else if (this._timer) {
      clearInterval(this._timer); this._timer = null;
    }
    if (!debugOn && r?._consoleMode) r.setConsoleMode?.(false);
    if (!debugOn && r?._statsMode) r.setStatsMode?.(false);
  },

  _refreshOnce() {
    // → cv_sync.md#refreshonce
    const av = SliderAtlas.version;
    if (this._atlasVer !== av) { this._atlasVer = av; this._reskinSliders(); }
    if (this._groups && this._groups.length) {
      for (const grp of this._groups) {
        this._paintBadge(grp);
        if (!grp.body.classList.contains('collapsed'))
          for (const rec of grp.recs) this._paintRow(rec);
      }
    } else {
      for (const rec of this._rows) this._paintRow(rec);
    }
  },

};
