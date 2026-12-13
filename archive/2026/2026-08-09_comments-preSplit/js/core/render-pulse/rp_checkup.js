// → rp_checkup.md#file
// @role: the shared cadence gate for the FPS Piano's automatic controllers — one clamped hz, one due() check, so ADAPT, M1 and RED cannot each invent their own clock
// js/core/render-pulse/rp_checkup.js
// THE SHARED CADENCE GATE for the FPS Piano's automatic controllers.
//
// ADAPT, M1 and RED all act on a clock. Given three clocks they would each
// drift on their own schedule, and two of them firing in the same frame would
// be indistinguishable from one of them firing twice. One gate, one hz, one
// due() answer - so the question "was this controller allowed to act this
// frame" has a single owner.
//
// DUE() IS A CONSUMING READ. It returns true at most once per interval and
// stamps the moment it does. Two callers asking in the same frame do not both
// get true; the second is told no. That is the point of the gate and the trap
// in it - a caller that asks in order to LOOK must use debugInfo(), never
// due(), or it silently eats the tick it was inspecting.
//
// The first call after a reset is always true: a controller that has never run
// is due immediately rather than waiting out one interval it did not exist for.
//
// hz is clamped 1..60 and a non-finite value falls back to 30, so a bad knob
// write degrades to the default instead of freezing or flooding the loop.
// Shared cadence gate for the FPS Piano automatic frame-pulse controllers.

let _hz = 30;
let _last = 0;

function _clampHz(v) {
  return Math.max(1, Math.min(60, Number.isFinite(+v) ? +v : 30));
}

export const PulseCheckup = {
  get hz() { return _hz; },
  setHz(v) { _hz = _clampHz(v); return _hz; },
  get intervalMs() { return 1000 / _hz; },
  reset(now = performance.now()) { _last = now; },
  due(now = performance.now()) {
    if (!_last) { _last = now; return true; }
    if (now - _last < this.intervalMs) return false;
    _last = now;
    return true;
  },
  debugInfo() {
    return { hz: _hz, intervalMs: +this.intervalMs.toFixed(3), last: _last };
  },
};

if (typeof window !== 'undefined') window._PulseCheckup = PulseCheckup;
export default PulseCheckup;
