// → ma_graph-pages.md#file
// @role: the page model for the Statistics division — same PAGES, same turn API as the panels, its own index. A graph declares its page the way a panel does
import { PAGES } from './ma_panel-pages.js';

export { PAGES };    // → ma_graph-pages.md#graph-pages

// → ma_graph-pages.md#graph-pages
// THE STATISTICS BOOK IS THE PANEL BOOK PLUS A USER PAGE, AND FOR A WHILE IT
// WAS PLUS TWO. This appended `{ id: 'user' }` unconditionally because when it
// was written `PAGES` had no user page. `PAGES` later gained one. Nothing
// objected: the list simply grew to eleven with two identical entries, so the
// Statistics division showed `10/11 USER` and `11/11 USER` rendering the same
// graphs, and turning past USER landed on USER again.
//
// `pageOf()` resolves a declared page by `some(pg => pg.id === declared)`, which
// is true for both copies, so every user graph matched both indices. No error,
// no warning, an extra page.
//
// A DERIVED LIST MUST NOT ASSUME WHAT THE BASE LIST DOES NOT CONTAIN. The append
// is kept — Statistics genuinely owns a page the panels may not — but it is now
// a union by id rather than a concatenation, so the base gaining or losing the
// entry changes nothing here either way.
const GRAPH_EXTRA = [{ id: 'user', title: 'USER' }];
const GRAPH_PAGES = [
  ...PAGES,
  ...GRAPH_EXTRA.filter(x => !PAGES.some(p => p.id === x.id)),
];

export const GraphPages = {
  on:     1,         // → ma_graph-pages.md#graphpages
  wrap:   1,
  _index: 0,

  get index()  { return this._index; },
  set index(v) { this.goto(v); },

  get count()    { return GRAPH_PAGES.length; },
  get page()     { return GRAPH_PAGES[this._index] || GRAPH_PAGES[0]; },
  get pageId()   { return this.page.id; },
  get pageName() { return this.on ? this.page.title : 'ALL'; },
  get pageNum()  { return this.on ? `${this._index + 1}/${GRAPH_PAGES.length}` : '—'; },

  pageOf(g) {
    const declared = g?.page ?? g?.config?.page;
    return GRAPH_PAGES.some(pg => pg.id === declared) ? declared : 'config';
  },

  shows(g) {
    if (!this.on) return true;
    return this.pageOf(g) === this.pageId;
  },

  countOn(pageId, graphs) {
    return (graphs || []).filter(g => this.pageOf(g) === pageId).length;
  },

  turn(dir) {
    if (!this.on) return false;
    const n = GRAPH_PAGES.length;
    let i = this._index + (dir > 0 ? 1 : -1);
    if (this.wrap) i = (i % n + n) % n;
    else i = Math.max(0, Math.min(n - 1, i));
    if (i === this._index) return false;
    this._index = i;
    this._announce();
    try { window._StatsView?.onPageChange(); } catch (_) {}
    return true;
  },

  goto(i) {
    const n = GRAPH_PAGES.length;
    let idx = i | 0;
    if (this.wrap) idx = (idx % n + n) % n;
    else idx = Math.max(0, Math.min(n - 1, idx));
    if (idx === this._index) return false;
    this._index = idx;
    this._announce();
    try { window._StatsView?.onPageChange(); } catch (_) {}
    return true;
  },

  _announce() {
    try { window.UpdateFeed?.push(`GRAPH ${this.pageNum} · ${this.pageName}`); } catch (_) {}
  },

  get doNext()  { return 0; },
  set doNext(v) { if (v) this.turn(1); },
  get doPrev()  { return 0; },
  set doPrev(v) { if (v) this.turn(-1); },
};

if (typeof window !== 'undefined') window._GraphPages = GraphPages;

export default GraphPages;
