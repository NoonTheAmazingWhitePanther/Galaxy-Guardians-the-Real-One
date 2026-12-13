// → gv_overrides.md#file
// @role: ManualOverrides — the knob table plus undo, the residue audit, set/get/reset

import { KNOBS } from './gv_knobs.js';
import { renderPath } from './gv_render-path.js';
import { Gain } from './gv_gain.js';
// → gv_overrides.md#manualoverrides
export const ManualOverrides = {
  ...KNOBS,

  _undoStack: [],
  _undoCap: 1000,
  _suppressUndo: false,
  _undoTs: 0,
  _recordUndo(key) {
    if (this._suppressUndo) return;
    const e = this[key];
    if (!e || typeof e !== 'object') return;
    const now = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    const top = this._undoStack[this._undoStack.length - 1];
    // → gv_overrides.md#recordundo
    if (top && top.key === key && (now - this._undoTs) < 600) {
      this._undoTs = now;
      return;
    }
    this._undoStack.push({ key, value: e.value, isManual: e.isManual });
    this._undoTs = now;
    if (this._undoStack.length > this._undoCap) this._undoStack.shift();
  },
  undo() {
    const last = this._undoStack.pop();
    if (!last) return false;
    const e = this[last.key];
    if (e && typeof e === 'object') { e.value = last.value; e.isManual = last.isManual; }
    return true;
  },
  clearUndo() { this._undoStack.length = 0; },

  residue() {
    const rows = [];
    for (const key of Object.keys(this)) {
      const e = this[key];
      if (!e || typeof e !== 'object' || e.isManual !== true) continue;
      rows.push({ key, value: e.value, origin: e._origin || 'unknown' });
    }
    rows.sort((a, b) => a.key.localeCompare(b.key));
    return {
      rows,
      manual:  rows.length,
      machine: rows.filter(r => r.origin === 'machine').length,
      unknown: rows.filter(r => r.origin === 'unknown').length,
      user:    rows.filter(r => r.origin === 'user').length,
    };
  },

  purgeResidue({ purgeAll = false } = {}) {
    const freed = [];
    for (const r of this.residue().rows) {
      if (!purgeAll && r.origin === 'user') continue;
      try { this.reset(r.key); freed.push(r.key); } catch (_) {}
    }
    if (freed.length) console.log(`[Gov] RESIDUE PURGED \u2014 ${freed.length} knobs released to AUTO: ${freed.join(', ')}`);
    return freed;
  },

  set(key, value) {
    if (this[key] !== undefined) {
      this._recordUndo(key);
      const wasManual = this[key].isManual;
      this[key].isManual = true;
      this[key].value    = value;
      // → gv_overrides.md#set
      this[key]._origin  = 'user';
      if (!wasManual) {
        try { window.UpdateFeed?.user(`MANUAL ${key} = ${value}`); } catch (_) {}
      }
    }
  },

  _manOpen: false,
  _manRefused: 0,
  _manWrites: [],

  manIsOpen() { return this._manOpen === true; },

  manSet(open, who) {
    const was = this._manOpen;
    this._manOpen = !!open;
    if (was !== this._manOpen) {
      try { localStorage.setItem('gg-man-open', this._manOpen ? '1' : '0'); } catch (_) {}
      try {
        window.UpdateFeed?.user(this._manOpen
          ? `MAN OPEN — automation may write manuals (${who || 'console'})`
          : 'MAN LOCKED — automation cannot write manuals');
      } catch (_) {}
    }
    return this._manOpen;
  },

  manReport() {
    return { open: this._manOpen, refused: this._manRefused, writes: this._manWrites.slice(-40) };
  },

  setMachine(key, value, who) {
    if (this[key] === undefined) return false;
    const before = this[key].value;
    this._recordUndo(key);
    this[key].isManual = true;
    this[key].value    = value;
    this[key]._origin  = 'machine';
    // → gv_overrides.md#setmachine
    if (this._manOpen) {
      this._manWrites.push({ key, from: before, to: value, who: who || '?', at: Date.now() });
      if (this._manWrites.length > 200) this._manWrites.splice(0, this._manWrites.length - 200);
    }
    return true;
  },

  promoteMachine(key, who) {
    if (this[key] === undefined) return false;
    if (this[key]._origin !== 'machine') return false;
    if (!this._manOpen) { this._manRefused++; return false; }
    this[key]._origin = 'user';
    this._manWrites.push({ key, from: 'machine', to: 'user (KEPT)', who: who || '?', at: Date.now() });
    try { window.UpdateFeed?.user(`MAN KEPT ${key} = ${this[key].value}`); } catch (_) {}
    return true;
  },

  reset(key) {
    if (this[key] !== undefined) {
      this._recordUndo(key);
      const wasManual = this[key].isManual;
      this[key].isManual = false;
      delete this[key]._origin;    // → gv_overrides.md#reset
      if (wasManual) {
        try { window.UpdateFeed?.user(`AUTO ${key}`); } catch (_) {}
      }
    }
  },

  resetAllVariables() {
    for (const key of Object.keys(this)) {
      const desc = Object.getOwnPropertyDescriptor(this, key);
      if (!desc || typeof desc.get === 'function') continue;    // → gv_overrides.md#resetallvariables
      const entry = desc.value;
      if (entry && typeof entry === 'object' && typeof entry.isManual === 'boolean') {
        entry.isManual = false;
      }
    }
    console.log('[Gov] ALL variables → AUTO');
    try { window.UpdateFeed?.user('AUTO — all knobs released'); } catch (_) {}
  },

  get(key, autoValue) {
    // → gv_overrides.md#gain
    // THE ONE READ CHOKEPOINT, AND THEREFORE WHERE A MASTER IS APPLIED. Gain
    // multiplies on the way OUT and never writes back: the stored value stays
    // exactly what the hand set, so a master returned to 1 is an exact return
    // and not two lossy trips (gv_gain.md#why).
    //
    // With every master neutral, Gain.apply is a single boolean test and this
    // path is unchanged — which is the condition for putting anything at all
    // on a read this hot (ru_01).
    const v = (this[key]?.isManual) ? this[key].value : autoValue;
    return Gain.active ? Gain.apply(key, v) : v;
  },

  /* → gv_overrides.md#base
   * THE VALUE WITHOUT GAIN. Anything that wants to WRITE a knob back, compare
   * it to a default, or encode it for transport must read the base — encoding
   * a gained value into K1 and decoding it on a build whose masters sit
   * elsewhere would restore a number nobody ever set. */
  base(key, autoValue) {
    return (this[key]?.isManual) ? this[key].value : autoValue;
  },

  isManual(key) {
    return this[key]?.isManual ?? false;
  },

  _proxy(key) {
    const self = this;
    return {
      get value()    { return self[key].value; },
      set value(v)   { self.set(key, v); },
      get isManual() { return self[key].isManual; },
    };
  },

  get renderFrameSkipProxy() { return this._proxy('renderFrameSkip'); },

  get renderPathName() { return renderPath().name; },
};
