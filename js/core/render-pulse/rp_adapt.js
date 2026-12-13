// → rp_adapt.md#file
// @role: THE ADAPT KEY — the piano played by measurement. It reads what the device is already managing and writes the matching pattern, so the cadence is the one you declared and not the one the load left you. Measures nothing new
import { RenderPulse } from '../co_render-pulse.js';

const WINDOWS      = [1, 3, 5, 7, 10];    // → rp_adapt.md#windows
const RESAMPLE_MS  = 3000;                // → rp_adapt.md#resample-ms
const MAX_STRIDE   = 8;                   // → rp_adapt.md#max-stride

let _enabled   = false;
let _phaseAt   = 0;       // → rp_adapt.md#phaseat
let _window    = 3;       // → rp_adapt.md#window
let _samples   = [];      // → rp_adapt.md#samples
let _beats     = [];      // → rp_adapt.md#beats
let _lastPaint = -1;      // → rp_adapt.md#lastpaint
let _stride    = 1;       // → rp_adapt.md#stride
let _seq       = 0;       // → rp_adapt.md#seq
let _last      = null;    // → rp_adapt.md#last

function _pickWindow() { return WINDOWS[(Math.random() * WINDOWS.length) | 0]; }

// → rp_adapt.md#applystride
function _applyStride(s) {
  const N = RenderPulse.slots;
  const keep = Math.max(1, Math.round(N / s));
  for (let i = 0; i < N; i++) RenderPulse.setKey(i, 0);
  for (let k = 0; k < keep; k++) RenderPulse.setKey(Math.round((k * N) / keep) % N, 1);
  _stride = s;
}

export const PulseAdapt = {

  get isOn()    { return _enabled; },
  get stride()  { return _stride; },
  get window()  { return _window; },
  // → rp_adapt.md#pulseadapt
  get lastSample() { return _last; },

  enable() {
    if (_enabled) return true;
    _enabled  = true;
    _phaseAt  = performance.now();
    _window   = _pickWindow();
    _samples  = []; _beats = [];
    _lastPaint = RenderPulse.lastPaintedBeat;
    return true;
  },

  disable() {
    _enabled = false;
    _samples = []; _beats = [];
    return false;
  },

  toggle() { return _enabled ? this.disable() : this.enable(); },

  tick(now = performance.now()) {
    if (!_enabled) return;

    // → rp_adapt.md#tick
    const painted = RenderPulse.lastPaintedBeat;
    if (painted !== _lastPaint) {
      _lastPaint = painted;
      if (_samples.length < _window) {
        _samples.push(RenderPulse.beatsMissed);
        _beats.push(painted);
      }
    }

    const due = (now - _phaseAt) >= RESAMPLE_MS;
    if (!due) return;

    if (_samples.length > 0) {
      let sum = 0;
      for (const v of _samples) sum += v;
      const avg    = sum / _samples.length;
      const stride = Math.max(1, Math.min(MAX_STRIDE, Math.round(avg)));

      _last = {
        seq: ++_seq,
        at: +now.toFixed(0),
        window: _window,
        taken: _samples.length,
        samples: _samples.slice(),
        beats: _beats.slice(),
        avg: +avg.toFixed(3),
        stride,
        changed: stride !== _stride,
      };

      if (stride !== _stride) _applyStride(stride);
    }

    _phaseAt = now;
    _window  = _pickWindow();
    _samples = []; _beats = [];
  },

  get label() { return _enabled ? `AD\u00b7${_stride}` : 'ADAPT'; },

  get debugInfo() {
    return {
      on: _enabled,
      stride: _stride,
      keysOn: RenderPulse.keysOn,
      window: _window,
      resampleMs: RESAMPLE_MS,
      maxStride: MAX_STRIDE,
      collected: _samples.length,
      last: _last,
    };
  },
};

if (typeof window !== 'undefined') window._PulseAdapt = PulseAdapt;

export default PulseAdapt;
