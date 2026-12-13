// → rp_checkup.md#file
// @role: the shared cadence gate for the FPS Piano's automatic controllers — one clamped hz, one due() check, so ADAPT, M1 and RED cannot each invent their own clock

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
