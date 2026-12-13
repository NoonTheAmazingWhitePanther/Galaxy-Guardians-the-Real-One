// → ma_console-pages.md#file
// @role: the page model for the live text console — reuses PAGES straight from ma_panel-pages.js, one category list and not a copy, but tracks its OWN index so the console remembers its page independently
import { PAGES } from './ma_panel-pages.js';

export { PAGES };

export const ConsolePages = {
  on:     1,         // → ma_console-pages.md#consolepages
  allMode: true,
  wrap:   1,
  _index: 0,

  get index()  { return this._index; },
  set index(v) { this.goto(v); },

  get count()    { return PAGES.length; },
  get page()     { return PAGES[this._index] || PAGES[0]; },
  get pageId()   { return this.page.id; },
  get pageName() { return this.allMode ? 'ALL' : this.page.title; },
  get pageNum()  { return this.allMode ? '—' : `${this._index + 1}/${PAGES.length}`; },

  section(id) {
    if (id === 'all') { this.allMode = true; }
    else {
      const i = PAGES.findIndex(p => p.id === id);
      if (i < 0) return false;
      this.allMode = false;
      this._index = i;
    }
    this._announce();
    try { window._ConsoleView?.onPageChange(); } catch (_) {}
    return true;
  },

  turn(dir) {
    if (!this.on) return false;
    this.allMode = false;    // → ma_console-pages.md#turn
    const n = PAGES.length;
    let i = this._index + (dir > 0 ? 1 : -1);
    if (this.wrap) i = (i % n + n) % n;
    else i = Math.max(0, Math.min(n - 1, i));
    if (i === this._index) return false;
    this._index = i;
    this._announce();
    try { window._ConsoleView?.onPageChange(); } catch (_) {}
    return true;
  },

  goto(i) {
    const n = PAGES.length;
    let idx = i | 0;
    if (this.wrap) idx = (idx % n + n) % n;
    else idx = Math.max(0, Math.min(n - 1, idx));
    if (idx === this._index) return false;
    this._index = idx;
    this._announce();
    try { window._ConsoleView?.onPageChange(); } catch (_) {}
    return true;
  },

  _announce() {
    try { window.UpdateFeed?.push(`CONSOLE ${this.pageNum} · ${this.pageName}`); } catch (_) {}
  },

  get doNext()  { return 0; },
  set doNext(v) { if (v) this.turn(1); },
  get doPrev()  { return 0; },
  set doPrev(v) { if (v) this.turn(-1); },
};

export default ConsolePages;
