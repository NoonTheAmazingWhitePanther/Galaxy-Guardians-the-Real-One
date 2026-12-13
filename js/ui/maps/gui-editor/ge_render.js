// → ge_render.md#file
// @role: painting the grid and its empty cells. A part of GuiEditor, assembled by the barrel
import { WorkWheel } from '../../../debug/de_work-wheel.js';
import { LONG_MS, PAGES, _cellKey } from './ge_util.js';
import { contextOf } from '../ma_page-contexts.js';

export const render = {
  _render() {
    if (!this._cellsHost) return;
    this._measure();
    const P = PAGES[this.page];
    // \u2192 ge_render.md#title-context
    // THE TITLE CARRIES THE CONTEXT AND THE ROLE, and that is not decoration:
    // whether a page can be removed is answered by whether it is its context's
    // Default, so the one place the user is looking has to say which it is.
    const ctx = contextOf(P.context);
    const badge = P.role === 'default' ? ' \u2022 DEFAULT' : P.role === 'free' ? ' \u2022 FREE' : '';
    const where = ctx ? `${ctx.title}${badge}` : (P.role === 'free' ? 'Free Page' : '\u2014');
    this._title.textContent = `${P.title}  \u00b7  ${where}  \u00b7  ${this.page + 1}/${PAGES.length}`;
    const host = this._cellsHost;
    host.innerHTML = '';
    const layout = this._pageLayout();
    const owned = new Set();    // → ge_render.md#owned

    // → ge_render.md#render
    for (const [key, w] of Object.entries(layout)) {
      const [c, r] = key.split(',').map(Number);
      const { W, H } = this._wh(w);
      for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) owned.add(_cellKey(c + i, r + j));
      host.appendChild(this._makeWidget(key, c, r, w));
    }
    for (let c = 1; c <= this._cols; c++) for (let r = 1; r <= this._rows; r++) {
      if (owned.has(_cellKey(c, r))) continue;
      host.appendChild(this._makeEmptyCell(c, r));
    }
    if (!Object.values(layout).some(w => w.id === 'wheel')) {
      try { WorkWheel.release(); } catch (_) {}
    }
    if (this._fadeIn) {
      const el = host.querySelector(`[data-key="${this._fadeIn}"]`);
      this._fadeIn = null;
      if (el) {
        el.classList.add('gg-hidden');
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('gg-hidden')));
      }
    }
  },

  _baseCellStyle(c, r, spanW = 1, spanH = spanW) {
    const { x, y } = this._cellPx(c, r);
    const wPx = spanW * this._cell + (spanW - 1) * this._gap;
    const hPx = spanH * this._cell + (spanH - 1) * this._gap;
    return `position:absolute;left:${x}px;top:${y}px;width:${wPx}px;height:${hPx}px;border-radius:10px;box-sizing:border-box;`;
  },

  _makeEmptyCell(c, r) {
    const d = document.createElement('div');
    d.style.cssText = this._baseCellStyle(c, r) + 'border:1px dashed rgba(127,216,255,0.22);';
    // → ge_render.md#makeemptycell
    let timer = null;
    d.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      timer = setTimeout(() => { timer = null; this._openDrop(c, r); }, LONG_MS);
    });
    const clr = () => { if (timer) { clearTimeout(timer); timer = null; } };
    d.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      const justOpened = timer === null;
      clr(); this._sealSizing(); this._closeSats();
      if (!justOpened) this._closeDrop();
    });
    d.addEventListener('pointerleave', clr);
    return d;
  },

  // → ge_render.md#render
};
