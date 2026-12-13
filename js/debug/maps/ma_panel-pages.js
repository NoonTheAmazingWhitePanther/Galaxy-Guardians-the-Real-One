// → ma_panel-pages.md#file
// @role: THE PAGES — the panel surface is a book, not one table. Only the current page is laid out, stamped, hit-tested or fed data, so a page of 4 panels costs 4 panels and not a book of 23

export const PAGES = [
  { id: 'rendering', title: 'RENDERING' },
  { id: 'physics',   title: 'PHYSICS'    },
  { id: 'maps',      title: 'MAPS'       },
  { id: 'sun',       title: 'SUN'        },
  { id: 'input',     title: 'INPUT'      },
  { id: 'updates',   title: 'UPDATES'    },
  { id: 'cycles',    title: 'CYCLES'     },
  { id: 'config',    title: 'CONFIGURATIONS' },
  { id: 'panels',    title: 'PANEL SETTINGS' },
  // → ma_panel-pages.md#pages
  { id: 'user',      title: 'USER' },
];

export const PanelPages = {
  on:      1,           // → ma_panel-pages.md#panelpages
  wrap:    1,
  _index:  0,

  get index()  { return this._index; },
  set index(v) { this.goto(v); },

  get count()    { return PAGES.length; },
  get page()     { return PAGES[this._index] || PAGES[0]; },
  get pageId()   { return this.page.id; },
  get pageName() { return this.on ? this.page.title : 'ALL'; },
  get pageNum()  { return this.on ? `${this._index + 1}/${PAGES.length}` : '—'; },

  pageOf(p) {
    const declared = p?.config?.page;
    return PAGES.some(pg => pg.id === declared) ? declared : 'config';
  },

  shows(p) {
    if (!this.on) return true;
    return this.pageOf(p) === this.pageId;
  },

  countOn(pageId, panels) {
    return (panels || []).filter(p => p.id !== 'selection' && this.pageOf(p) === pageId).length;
  },

  turn(dir) {
    if (!this.on) return false;
    const n = PAGES.length;
    let i = this._index + (dir > 0 ? 1 : -1);
    if (this.wrap) i = (i % n + n) % n;
    else i = Math.max(0, Math.min(n - 1, i));
    if (i === this._index) return false;
    this._index = i;
    this._announce();
    try { window._DebugRouter?.onPageChange(); } catch (_) {}
    return true;
  },

  goto(i) {
    const n = PAGES.length;
    let idx = i | 0;
    if (this.wrap) idx = (idx % n + n) % n;         // → ma_panel-pages.md#goto
    else idx = Math.max(0, Math.min(n - 1, idx));
    if (idx === this._index) return false;
    this._index = idx;
    this._announce();
    try { window._DebugRouter?.onPageChange(); } catch (_) {}
    return true;
  },

  _announce() {
    try { window.UpdateFeed?.push(`PAGE ${this.pageNum} · ${this.pageName}`); } catch (_) {}
  },

  get doNext()  { return 0; },
  set doNext(v) { if (v) this.turn(1); },
  get doPrev()  { return 0; },
  set doPrev(v) { if (v) this.turn(-1); },
};

export default PanelPages;
