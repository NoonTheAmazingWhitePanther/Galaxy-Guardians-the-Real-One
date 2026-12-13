// → rp_red.md#file
// @role: RED — the third adaptive mode and the only one that does not measure or average. It reads the keys the pulse ALREADY painted red and acts on them the same frame, where ADAPT and M1 decide on a 3-second clock
import { RenderPulse } from '../co_render-pulse.js';

const MIN_KEYS  = 1;         // → rp_red.md#min-keys
const CHURN_EMA = 0.08;      // → rp_red.md#churn-ema
const MAX_SPACE = 4;         // → rp_red.md#max-space

// → rp_red.md#enabled

let _enabled   = false;
let _lastPaint = -1;
const _owned = new Uint8Array(RenderPulse.SLOT_CAP);          // → rp_red.md#owned
const _offAt = new Int32Array(RenderPulse.SLOT_CAP).fill(-1);  // → rp_red.md#offat

let _spacing = 1;             // → rp_red.md#spacing
let _even = false;              // → rp_red.md#even
let _cleanRun = 0;            // → rp_red.md#cleanrun
let _rev = -1;                // → rp_red.md#rev
let _released = 0;            // → rp_red.md#released
let _cut = 0, _filled = 0;    // → rp_red.md#filled
let _churn = 0;               // → rp_red.md#churn
let _lastMove = '\u2014';

// → rp_red.md#restoreall
function _restoreAll() {
  let n = 0;
  for (let i = 0; i < RenderPulse.slots; i++) {
    if (_owned[i]) { RenderPulse.setKey(i, 1); _owned[i] = 0; _offAt[i] = -1; n++; }
  }
  _rev = RenderPulse.maskRev;
  return n;
}

// → rp_red.md#syncbase
function _syncBase() {
  if (RenderPulse.maskRev === _rev) return false;
  _owned.fill(0); _offAt.fill(-1);
  _rev = RenderPulse.maskRev;
  _released++;
  return true;
}

// → rp_red.md#oldestowned
function _oldestOwned() {
  let best = -1, bestAt = Infinity;
  for (let i = 0; i < RenderPulse.slots; i++) {
    if (_owned[i] && _offAt[i] < bestAt) { bestAt = _offAt[i]; best = i; }
  }
  return best;
}

export const Red = {

  get isOn()   { return _enabled; },
  // → rp_red.md#red
  get spacing() { return _spacing; },
  get even() { return _even; },
  get keysOn() { return RenderPulse.keysOn; },
  get held()   { let n = 0; for (let i = 0; i < RenderPulse.slots; i++) n += _owned[i]; return n; },
  get churn()  { return +_churn.toFixed(3); },

  enable(spacing = 1) {
    _spacing = Math.max(1, Math.min(MAX_SPACE, Math.round(spacing) || 1));
    if (_enabled) { _cleanRun = 0; return true; }
    _enabled = true;
    _owned.fill(0); _offAt.fill(-1);
    _cut = 0; _filled = 0; _churn = 0; _cleanRun = 0; _released = 0; _lastMove = '\u2014';
    _lastPaint = RenderPulse.lastPaintedBeat;
    _rev = RenderPulse.maskRev;
    return true;
  },

  setEven(on = true) {
    _even = !!on;
    if (_even && !_enabled) this.enable(1);
    return _even;
  },

  toggleEven() {
    return this.setEven(!_even);
  },

  disable() {
    if (_enabled) _restoreAll();      // → rp_red.md#disable
    _enabled = false;
    _even = false;
    _cleanRun = 0;
    _lastMove = '\u2014';
    return false;
  },

  toggle(spacing = 1) {
    const want = Math.max(1, Math.min(MAX_SPACE, Math.round(spacing) || 1));
    if (_enabled && _spacing === want) return this.disable();
    return this.enable(want);
  },

  tick() {
    if (!_enabled) return;
    // → rp_red.md#tick
    _syncBase();

    const painted = RenderPulse.lastPaintedBeat;
    if (painted === _lastPaint) return;
    const gap = painted - _lastPaint;

    if (_lastPaint < 0 || gap < 1 || gap > 240) { _lastPaint = painted; return; }

    let changes = 0;

    let starved = 0;
    if (gap > 1) {
      for (let b = _lastPaint + 1; b < painted; b++) {
        const sl = RenderPulse.slotOf(b);
        if (!RenderPulse.isKeyOn(sl)) continue;
        starved++;
        if (RenderPulse.keysOn <= MIN_KEYS) break;
        RenderPulse.setKey(sl, 0);
        _owned[sl] = 1; _offAt[sl] = b;
        _rev = RenderPulse.maskRev;
        _cut++; changes++;
      }
    }

    if (starved === 0) {
      _cleanRun++;
      if (_cleanRun >= _spacing) {
        _cleanRun = 0;
        let k = _oldestOwned();
        if (_even) {
          const candidates = [];
          const N = RenderPulse.slots;
          for (let i = 0; i < N; i++) if (_owned[i]) candidates.push(i);
          if (candidates.length > 1) {
            let best = candidates[0], bestScore = -1;
            for (const c of candidates) {
              let nearest = N;
              for (let i = 0; i < N; i++) {
                if (i === c || RenderPulse.isKeyOn(i)) continue;
                const d = Math.abs(c - i);
                nearest = Math.min(nearest, d, N - d);
              }
              if (nearest > bestScore) { bestScore = nearest; best = c; }
            }
            k = best;
          }
        }
        if (k >= 0) {
          RenderPulse.setKey(k, 1);
          _owned[k] = 0; _offAt[k] = -1;
          _rev = RenderPulse.maskRev;
          _filled++; changes++;
          _lastMove = `${_even ? 'even ' : ''}fill ${k}`;
        }
      }
    } else {
      _cleanRun = 0;
      _lastMove = `cut ${starved}`;
    }

    _churn += (changes - _churn) * CHURN_EMA;
    _lastPaint = painted;
  },

  get label() { return _enabled ? `R\u00b7${RenderPulse.keysOn}` : 'RED'; },

  get debugInfo() {
    return {
      on: _enabled,
      spacing: _spacing,
      even: _even,
      cleanRun: _cleanRun,
      keysOn: RenderPulse.keysOn,
      held: this.held,
      cut: _cut,
      filled: _filled,
      // → rp_red.md#debuginfo
      released: _released,
      churn: this.churn,
      lastMove: _lastMove,
    };
  },
};

if (typeof window !== 'undefined') window._Red = Red;

export default Red;
