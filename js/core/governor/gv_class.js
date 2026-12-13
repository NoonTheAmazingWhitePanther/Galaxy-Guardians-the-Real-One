// → gv_class.md#file
// @role: the Governor class — what a debug panel button or slider actually drives

import { _govBase } from './gv_dynamic-max.js';
// → gv_class.md#governor
export class Governor {
  // → gv_class.md#modes
  // THREE MODES. `cycle` was added at 1.002 because a panel had been ASKING for
  // it since before this file was gated: pa_planetbrush declared
  // `"mode": "cycle"` on ColorPalette.current and got `add` with no min and no
  // max, so the palette index walked past the end of the palette and never came
  // back. The console said so on every boot, nine times, and nothing read it.
  static MODES = new Set(['add', 'mult', 'cycle']);

  constructor(variable, config = {}) {
    if (!variable || typeof variable.get !== 'function' || typeof variable.set !== 'function') {
      throw new Error('[Governor] variable must have get() and set() methods');
    }

    this.variable = variable;
    // → gv_class.md#constructor
    if (config.mode && !Governor.MODES.has(config.mode)) {
      console.warn(`[Governor] unknown mode '${config.mode}' — falling back to 'add'. Known: ${[...Governor.MODES].join(', ')}`);
    }
    this.mode = config.mode || 'add';
    this.step = config.step ?? 1;
    // → gv_class.md#multfactor
    // THE MULTIPLY FACTOR, AND WHY IT IS NOT JUST `this.step`.
    //
    // 'mult' was hardcoded x2 and never read `step`. pa_sun declared
    // `step: 1.5` beside it and got nothing — the field READ as if it were
    // honoured, which is how that line came to be written in the first place.
    //
    // It cannot simply become `this.step`, because `step` defaults to 1 and the
    // other eleven mult knobs declare none. x1 is a no-op and every one of them
    // would have frozen — a fix that breaks eleven working buttons to mend one
    // broken one. So: an explicitly declared step above 1 is honoured, and
    // anything else keeps the historical x2.
    this.multFactor = (typeof config.step === 'number' && config.step > 1) ? config.step : 2;
    this.min = config.min ?? -Infinity;
    this._maxConfig = config.max ?? Infinity;
    this.dynamicMaxFromBase = !!config.dynamicMaxFromBase;
    this.dynamicMaxSource = config.dynamicMaxSource || 'render';
    this.steps = config.steps || null;
    // → gv_class.md#options
    // AN ORDERED LIST OF ARBITRARY VALUES, not necessarily numbers. `steps` does
    // numeric distance arithmetic and cannot hold strings; pa_planetbrush has
    // been declaring `options: ['ember','ocean',…]` on ColorPalette.current
    // since before this class was gated, and NOTHING HAS EVER READ THE FIELD.
    this.options = Array.isArray(config.options) && config.options.length ? config.options : null;
    this.isManual = false;
  }

  get max() {
    if (this.dynamicMaxFromBase) {
      return _govBase(this.dynamicMaxSource);
    }
    return this._maxConfig;
  }

  set max(v) {
    this._maxConfig = v;
  }

  multiply() {
    this._step(1);
    this.isManual = true;
    // → gv_class.md#multiply
    this._clampToRange();
  }

  divide() {
    this._step(-1);
    this.isManual = true;
    this._clampToRange();
  }
  add() {
    this.multiply();
  }

  subtract() {
    this.divide();
  }

  idle() {
    // → gv_class.md#idle
    if (typeof this.variable.reset === 'function') {
      this.variable.reset();
    }
    this.isManual = false;
    console.log(`[Governor] IDLE → value=${this.variable.get()}`);
  }

  resetToZero() {
    this.variable.set(0);
    this.isManual = true;
    console.log(`[Governor] RESET → value=0`);
  }

  _clampToRange() {
    const v = this.variable.get();
    if (typeof v !== 'number') return;
    const clamped = Math.max(this.min, Math.min(this.max, v));
    if (clamped !== v) this.variable.set(clamped);
  }

  _step(direction) {
    const current = this.variable.get();

    // → gv_class.md#optionstep
    // CHECKED BEFORE THE FINITE TEST, because the whole point of an options list
    // is that its members are not numbers.
    //
    // THE FAULT THIS CLOSES, and it is worse than the console suggested. The
    // Palette button declared `mode: 'cycle'` with an `options` array of six
    // STRINGS. 'cycle' was unknown, so it fell back to 'add'; 'add' read
    // `ColorPalette.current`, got 'ember', failed Number.isFinite and returned.
    // The button has never done anything at all — it did not misbehave, it was
    // inert, and it warned twice per press into a console nobody was reading.
    if (this.options) {
      const i = this.options.indexOf(current);
      const n = this.options.length;
      // An unknown current value lands on the first option rather than throwing.
      const next = i < 0 ? this.options[0] : this.options[(((i + direction) % n) + n) % n];
      this.variable.set(next);
      return;
    }

    if (current == null || !Number.isFinite(current)) {
      console.warn('[Governor] current value is not finite:', current);
      return;
    }

    let next;

    if (this.steps) {
      const idx = this.steps.indexOf(current);
      if (idx === -1) {
        let nearestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < this.steps.length; i++) {
          const dist = Math.abs(this.steps[i] - current);
          if (dist < minDist) {
            minDist = dist;
            nearestIdx = i;
          }
        }
        next = this.steps[nearestIdx];
      } else {
        const newIdx = Math.max(0, Math.min(this.steps.length - 1, idx + direction));
        next = this.steps[newIdx];
      }
    } else {
      if (this.mode === 'cycle') {
        // → gv_class.md#cycle
        // WRAPS INSTEAD OF CLAMPING, which is the entire difference from `add`
        // and the reason falling back to `add` was wrong rather than merely
        // noisy. Needs a finite range; without one there is nothing to wrap
        // around, and silently behaving like `add` is what this replaces.
        const lo = Number.isFinite(this.min) ? this.min : 0;
        const hi = Number.isFinite(this.max) ? this.max : null;
        if (hi === null || hi <= lo) {
          console.warn(`[Governor] mode 'cycle' needs a finite min and max — got ${this.min}..${this.max}. Not stepping.`);
          return;
        }
        const span = hi - lo + 1;
        next = lo + (((current - lo + this.step * direction) % span) + span) % span;
      } else if (this.mode === 'mult') {
        next = direction > 0 ? current * this.multFactor : current / this.multFactor;
      } else {
        next = current + this.step * direction;
      }
      if (this.mode !== 'cycle') next = Math.max(this.min, Math.min(this.max, next));
    }

    this.variable.set(next);  }

  get value() {
    return this.variable.get();
  }

  get label() {
    if (this.isManual) {
      const v = this.variable.get();
      const display = Number.isFinite(v) ? v.toFixed(2) : '?';
      return `MANUAL:${display}`;
    }
    return 'AUTO';
  }

  get pressure() {
    if (!Number.isFinite(this.max)) return 0;
    const v = this.variable.get();
    if (!Number.isFinite(v)) return 0;
    return Math.min(1, Math.max(0, (v - this.min) / (this.max - this.min)));
  }
}
