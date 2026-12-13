// → rp_auto-m1.md#file
// @role: AUTO M1 — the piano climbed ONE key at a time, up or down, with a deadband. ADAPT jumps to a whole pattern and can only land on the 8 a stride of 1..8 produces; M1 reaches everything in between
import { RenderPulse } from '../co_render-pulse.js';
import { PulseAdapt } from './rp_adapt.js';

const WINDOWS     = [1, 3, 5, 7, 10];    // → rp_auto-m1.md#windows
const RESAMPLE_MS = 3000;                // → rp_auto-m1.md#resample-ms
const CLEAN_RUN   = 2;                   // → rp_auto-m1.md#clean-run
const MIN_KEYS    = 1;                   // → rp_auto-m1.md#min-keys

// → rp_auto-m1.md#min-paints
const MIN_PAINTS  = 5;

let _enabled  = false;
let _phaseAt  = 0;
let _window   = 3;
let _paints   = 0;       // → rp_auto-m1.md#paints
let _starved  = 0;       // → rp_auto-m1.md#starved
let _seen     = 0;       // → rp_auto-m1.md#seen
let _skip     = 0;       // → rp_auto-m1.md#skip

// → rp_auto-m1.md#lastpaint
let _lastPaint = -1;
let _clean    = 0;       // → rp_auto-m1.md#clean
let _seq      = 0;        // → rp_auto-m1.md#seq
let _last     = null;    // → rp_auto-m1.md#last

function _pickWindow() { return WINDOWS[(Math.random() * WINDOWS.length) | 0]; }

// → rp_auto-m1.md#ceiling
function _ceiling() {
  const N = RenderPulse.slots;
  const grid = RenderPulse.hz, panel = RenderPulse.baseHz;
  if (!(grid > 0) || !(panel > 0)) return N;
  return Math.max(MIN_KEYS, Math.min(N, Math.round(N * Math.min(1, panel / grid))));
}

// → rp_auto-m1.md#slots
function _slots(on) {
  const out = [];
  for (let i = 0; i < RenderPulse.slots; i++) if (RenderPulse.isKeyOn(i) === on) out.push(i);
  return out;
}

function _stepDown() {
  const on = _slots(true);
  if (on.length <= MIN_KEYS) return null;
  const k = on[(Math.random() * on.length) | 0];
  RenderPulse.setKey(k, 0);
  return k;
}

function _stepUp() {
  if (RenderPulse.keysOn >= _ceiling()) return null;
  const off = _slots(false);
  if (!off.length) return null;
  const k = off[(Math.random() * off.length) | 0];
  RenderPulse.setKey(k, 1);
  return k;
}

export const AutoM1 = {

  get isOn()   { return _enabled; },
  get keysOn() { return RenderPulse.keysOn; },
  get ceiling() { return _ceiling(); },
  // → rp_auto-m1.md#autom1
  get lastSample() { return _last; },

  enable() {
    if (_enabled) return true;
    _enabled   = true;
    _phaseAt   = performance.now();
    _window    = _pickWindow();
    _skip      = (Math.random() * 3) | 0;
    _paints    = 0; _starved = 0; _seen = 0; _clean = 0;
    _lastPaint = RenderPulse.lastPaintedBeat;
    return true;
  },

  disable() {
    _enabled = false;
    _paints = 0; _starved = 0; _seen = 0; _clean = 0;
    return false;
  },

  toggle() { return _enabled ? this.disable() : this.enable(); },

  tick(now = performance.now()) {
    if (!_enabled) return;
    // → rp_auto-m1.md#tick
    if (PulseAdapt.isOn) { this.disable(); return; }

    const painted = RenderPulse.lastPaintedBeat;
    if (painted !== _lastPaint) {
      const gap = painted - _lastPaint;
      if (_skip > 0) { _skip--; _lastPaint = painted; return; }
      if (_seen < _window) {
        if (_lastPaint >= 0 && gap > 1 && gap <= 240) {
          for (let b = _lastPaint + 1; b < painted; b++) if (RenderPulse.isKeyOn(b)) _starved++;
        }
        _seen++; _paints++;
      }
      _lastPaint = painted;
    }

    if ((now - _phaseAt) < RESAMPLE_MS) return;

    if (_paints < MIN_PAINTS) {
      _phaseAt = now;
      _window  = _pickWindow();
      _skip    = (Math.random() * 3) | 0;
      _seen    = 0;
      return;
    }

    {
      const rate = _starved / _paints;       // → rp_auto-m1.md#rate
      let move = 'hold', key = null;

      if (rate >= 1.0) {
        key = _stepDown();
        move = key === null ? 'floor' : 'down';
        _clean = 0;
      } else if (rate === 0) {
        _clean++;
        if (_clean >= CLEAN_RUN) {
          key = _stepUp();
          move = key === null ? 'ceiling' : 'up';
          if (key !== null) _clean = 0;
        }
      } else {
        _clean = 0;
      }

      _last = {
        seq: ++_seq,
        at: +now.toFixed(0),
        window: _window,
        paints: _paints,
        starved: _starved,
        rate: +rate.toFixed(3),
        move,
        key,
        keysOn: RenderPulse.keysOn,
        ceiling: _ceiling(),
        cleanRun: _clean,
      };
    }

    _phaseAt = now;
    _window  = _pickWindow();
    _skip    = (Math.random() * 3) | 0;
    _paints  = 0; _starved = 0; _seen = 0;
  },

  get label() { return _enabled ? `M1\u00b7${RenderPulse.keysOn}` : 'M1'; },

  get debugInfo() {
    return {
      on: _enabled,
      keysOn: RenderPulse.keysOn,
      ceiling: _ceiling(),
      window: _window,
      resampleMs: RESAMPLE_MS,
      cleanRun: _clean,
      cleanNeeded: CLEAN_RUN,
      minPaints: MIN_PAINTS,
      paints: _paints,
      seen: _seen,
      starved: _starved,
      last: _last,
    };
  },
};

if (typeof window !== 'undefined') window._AutoM1 = AutoM1;

export default AutoM1;
