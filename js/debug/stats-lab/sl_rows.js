// → sl_rows.md#file
// @role: the user's authored equations AND their persistence — two exported objects from ONE file, because `_rows` is rebound by clearRows and by load and a rebound binding cannot be written from two files. Two objects rather than one so the barrel can assemble them in the original member order

import { LS_KEY, _hist } from './sl_util.js';
// → sl_rows.md#rows
let _rows = [];

export const ROWS = {
  // → sl_rows.md#rows

  rows() { return _rows; },

  addRow(def = {}) {
    const id = def.id || `row_${Date.now().toString(36)}_${(Math.random() * 1e4 | 0)}`;
    _rows.push({
      id,
      name:    def.name    || 'NEW READING',
      a:       def.a       || { kind: 'engine', src: 'fps' },
      b:       def.b       || null,
      op:      def.op      || 'value',
      unit:    def.unit    ?? 1,
      group:   def.group   || '',
      chartType: def.chartType || 'line',    // → sl_rows.md#addrow
      color:   def.color   || 'rgba(120,220,255,0.9)',
      page:    def.page    || 'user',
    });
    this._save();
    try { window._DebugRouter?.syncGraphPanels?.(); } catch (_) {}
    return id;
  },

  updateRow(id, patch) {
    const r = _rows.find(x => x.id === id);
    if (!r) return false;
    Object.assign(r, patch);
    this._save();
    // → sl_rows.md#updaterow
    try {
      const p = window._DebugRouter?.panels?.find(x => x.isGraph && x.rowId === id);
      if (p) {
        if (patch.name) p.title = patch.name;
        p._chromeDirty = true;
        p._dataDirty = true;
        if (p._bake) { p._bake._sig = ''; }
      }
    } catch (_) {}
    return true;
  },

  removeRow(id) {
    const i = _rows.findIndex(x => x.id === id);
    if (i < 0) return false;
    _rows.splice(i, 1);
    _hist.delete(id);
    this._save();
    try { window._DebugRouter?.syncGraphPanels?.(); } catch (_) {}
    return true;
  },

  moveRow(id, dir) {                         // → sl_rows.md#moverow
    const i = _rows.findIndex(x => x.id === id);
    if (i < 0) return false;
    const j = i + (dir < 0 ? -1 : 1);
    if (j < 0 || j >= _rows.length) return false;
    [_rows[i], _rows[j]] = [_rows[j], _rows[i]];
    this._save();
    return true;
  },

  clearRows() { _rows = []; _hist.clear(); this._save(); },

};

// → sl_rows.md#persist
export const PERSIST = {

  _save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(_rows)); } catch (_) {}
  },

  load() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        // → sl_rows.md#load
        _rows = arr.filter(r => r && r.id && r.a)
                   .map(r => ({ ...r, page: r.page || 'user' }));
      }
    } catch (_) {}
  },

  seedExamples() {
    if (_rows.length) return;
    this.addRow({ name: 'FPS', a: { kind: 'engine', src: 'fps' }, op: 'value',
                  group: 'planets', color: 'rgba(120,220,255,0.9)' });
    this.addRow({ name: 'FLARES ENDED / 10 PLANETS',
                  a: { kind: 'engine', src: 'flaresEnded' },
                  b: { kind: 'engine', src: 'planets' }, op: 'per', unit: 10,
                  group: 'planets', color: 'rgba(255,180,120,0.9)' });
    this.addRow({ name: 'DRAW ms PER PLANET',
                  a: { kind: 'probe', src: 'render.drawAll', reducer: 'avg' },
                  b: { kind: 'engine', src: 'planets' }, op: 'ratio',
                  group: 'planets', color: 'rgba(200,160,255,0.9)' });
  },
};

export { _rows };
