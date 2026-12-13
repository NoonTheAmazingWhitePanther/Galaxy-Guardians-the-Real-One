// → ge_io.md#file
// @role: export, import, and splitting a book. A part of GuiEditor, assembled by the barrel
import { InDroplist } from '../../../input/in_droplist.js';
import { K_COLS, K_DEBUGPOS, _cellKey } from './ge_util.js';

export const io = {
  _export() {
    try {
      const data = JSON.stringify({
        v: 2,
        stamp: new Date().toISOString(),
        cols: this._cols,
        rows: this._rows,
        cell: this._cell,
        gap: this._gap,
        safe: this._safe,
        viewport: {
          w: (typeof window !== 'undefined' && window.innerWidth) || 0,
          h: (typeof window !== 'undefined' && window.innerHeight) || 0,
        },
        debugPos: this.debugPos,
        layouts: this.layouts,
      }, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'gg-gui-layouts.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      try { window.UpdateFeed?.push(`Exported ${Object.keys(this.layouts).length} layouts @ ${this._cols}×${this._rows}`); } catch (_) {}
    } catch (err) { console.error('[GuiEditor] export failed:', err); }
  },

  _import() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'application/json,.json';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      f.text().then((t) => {
        try {
          const d = JSON.parse(t);
          const lay = d.layouts || d;    // → ge_io.md#lay
          if (!lay || typeof lay !== 'object') throw new Error('not a layouts object');
          this.layouts = lay;
          if (Number.isFinite(+d.cols)) {
            // → ge_io.md#import
            try { localStorage.setItem(K_COLS(this._orient), String(+d.cols)); } catch (_) {}
          }
          if (d.debugPos && +d.debugPos.c >= 1 && +d.debugPos.r >= 1) {
            this.debugPos = { c: +d.debugPos.c | 0, r: +d.debugPos.r | 0, w: 1 };
            try { localStorage.setItem(K_DEBUGPOS(this._orient), JSON.stringify(this.debugPos)); } catch (_) {}
          }
          this._save();
          this._render();
          const over = [];
          for (const [pid, L] of Object.entries(this.layouts)) {
            for (const [k, w] of Object.entries(L || {})) {
              const r = +String(k).split(',')[1];
              const { H } = this._wh(w);
              if (r + H - 1 > this._rows) { over.push(`${pid} @${k}`); break; }
            }
          }
          if (over.length) {
            const msg = `Import: ${over.length} page(s) have cells below row ${this._rows} — ${over.slice(0, 3).join(', ')}`;
            console.warn(`[GuiEditor] ${msg}`);
            try { window.UpdateFeed?.push(msg); } catch (_) {}
          }
        } catch (err) { console.error('[GuiEditor] import failed:', err); }
      });
    };
    inp.click();
  },

  _split(key, w) {
    const entry = InDroplist.get(w.id);
    if (!entry || entry.kind !== 'modes') return;
    const layout = this._pageLayout();
    const [, r0] = key.split(',').map(Number);
    delete layout[key];
    const free = (c, r) => {
      for (const [k, o] of Object.entries(layout)) {
        const [oc, or] = k.split(',').map(Number);
        const oh = this._wh(o);
        if (c < oc + oh.W && oc < c + 1 && r < or + oh.H && or < r + 1) return false;
      }
      return true;
    };
    for (const m of entry.modes) {
      let placedChild = false;
      for (let dr = 0; dr < this._rows && !placedChild; dr++) {
        for (const r of [r0 + dr, r0 - dr]) {
          if (r < 1 || r > this._rows || placedChild) continue;
          for (let c = 1; c <= this._cols && !placedChild; c++) {
            if (free(c, r)) { layout[_cellKey(c, r)] = { id: `${w.id}.${m.id}`, w: 1 }; placedChild = true; }
          }
        }
      }
    }
    this._save();
    this._closeSats();
    this._render();
  },

  // → ge_io.md#io
};
