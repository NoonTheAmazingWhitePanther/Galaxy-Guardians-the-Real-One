// → ww_knobs.md#file
// @role: the wheel's declared knobs and its read-only readouts. A part of WorkWheel, assembled by the barrel

export const knobs = {
  on:        1,       // → ww_knobs.md#knobs

  hz:        60,

  frames:    60,

  size:      36,

  resyncSec: 1,

  rgvOn:     1,

  holdSec:   5,

  spread:    0.18,

  rgv:       0,

  offer:     0,

  get period()   { return 1000 / (this.hz || 60); },

  get driftF()   { return +this._driftF.toFixed(2); },

  get driftDeg() { return Math.round(this._driftF * (360 / this.frames)); },

  get verdict()  { const d = Math.abs(this._driftF); return d < 0.5 ? 'ONE' : (d < 2 ? 'BLUR' : 'TWO'); },

  get modeName() { return this.resyncSec > 0 ? `FORGIVE ${this.resyncSec}s` : 'DEBT'; },

  get lawName()  { return `${this.hz} · ${this.frames}f`; },

  get offerName(){ return this.offer ? `${this.offer} ⚙` : '—'; },

  get doAdopt()  { return 0; },

  set doAdopt(v) { if (v) this.adopt(); },

  get doSync()   { return 0; },

  set doSync(v)  { if (v) this.sync(); },

};
