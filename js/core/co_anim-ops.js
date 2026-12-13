// → co_anim-ops.md#file
// @role: THE ANIMATION QUEUE — the list that advances indices and computes NOTHING. Kept out of QueOps because budgeting a +1 costs more than the +1; register() throws on a function so it stays that way

import { ManualOverrides, ScreenGov } from './co_governor.js';

// → co_anim-ops.md#entries
const _entries = new Map();

let _advances = 0;       // → co_anim-ops.md#advances
let _ticks    = 0;
let _lastN    = 0;
let _modeWas  = -1;      // → co_anim-ops.md#modewas
let _nominalWas = -1;

const _num = (v, d) => (Number.isFinite(v) ? v : d);

// → co_anim-ops.md#mode-tick
const MODE_TICK = 0, MODE_CLOCK = 1;

// → co_anim-ops.md#nominal-hz
function _nominalHz() {
  const h = ScreenGov.effectiveHz;
  return (h >= 1 && h <= 480) ? h : 60;
}

function _hzOf(e) { return e.step * _nominalHz(); }

function _mode() {
  return ManualOverrides.get('animTimebase', MODE_TICK) >= 1 ? MODE_CLOCK : MODE_TICK;
}

// → co_anim-ops.md#anchor
function _anchor(e, p, now) {
  const hz = _hzOf(e);
  e.t0 = now - (hz > 0 ? (p / hz) * 1000 : 0);
}

export const AnimOps = {

  // → co_anim-ops.md#animops
  register(key, opts = {}) {
    for (const [k, v] of Object.entries(opts)) {
      if (typeof v === 'function') {
        throw new Error(
          `[AnimOps] "${key}.${k}" is a function. The animation queue advances ` +
          `indices and computes nothing (O.6d). An entry that CAN compute ` +
          `belongs to QueOps, however rarely it does.`);
      }
    }
    const e = _entries.get(key) || { key, phase: 0, index: 0, t0: performance.now() };
    if (!Object.getOwnPropertyDescriptor(e, 'hz')) {
      Object.defineProperty(e, 'hz', { get() { return _hzOf(this); }, enumerable: false });
    }
    e.frames = Math.max(1, Math.round(_num(opts.frames, e.frames ?? 1)));
    e.step   = Math.max(0, _num(opts.step, e.step ?? 1));
    e.family = opts.family ?? e.family ?? 'misc';
    // → co_anim-ops.md#register
    e.loop   = opts.loop === undefined ? (e.loop === undefined ? true : e.loop) : !!opts.loop;
    if (e.done === undefined) e.done = false;
    if (e.warm === undefined) e.warm = false;
    if (e.index >= e.frames) e.index = e.index % e.frames;
    _entries.set(key, e);
    return e;
  },

  setWarm(key, warm, frames) {
    const e = _entries.get(key);
    if (!e) return false;
    e.warm = !!warm;
    if (Number.isFinite(frames) && frames >= 1) {
      e.frames = Math.round(frames);
      if (e.index >= e.frames) e.index = e.index % e.frames;
    }
    return true;
  },

  unregister(key) { return _entries.delete(key); },

  tick(now = performance.now()) {
    _ticks++;
    const mode = _mode();
    const nominal = _nominalHz();
    // → co_anim-ops.md#tick
    if (mode !== _modeWas || nominal !== _nominalWas) {
      for (const e of _entries.values()) _anchor(e, e.phase, now);
      _modeWas = mode;
      _nominalWas = nominal;
    }
    let n = 0;
    for (const e of _entries.values()) {
      if (e.done) { n++; continue; }

      if (mode === MODE_CLOCK) {
        const hz = e.step * nominal;
        e.phase = hz > 0 ? ((now - e.t0) / 1000) * hz : 0;
      } else {
        e.phase += e.step;
      }

      if (e.phase >= e.frames) {
        if (e.loop) {
          e.phase -= e.frames * Math.floor(e.phase / e.frames);
          if (mode === MODE_CLOCK) _anchor(e, e.phase, now);
        } else {
          e.phase = e.frames - 1;
          e.done  = true;
        }
      }
      e.index = e.phase | 0;
      n++;
    }
    _advances += n;
    _lastN = n;
    return n;
  },

  restart(key, now = performance.now()) {
    const e = _entries.get(key);
    if (!e) return false;
    e.phase = 0; e.index = 0; e.done = false;
    _anchor(e, 0, now);
    return true;
  },

  isDone(key) { return _entries.get(key)?.done === true; },

  index(key) { return _entries.get(key)?.index ?? 0; },

  isWarm(key) { return _entries.get(key)?.warm === true; },

  get census() {
    let warm = 0, cold = 0;
    const families = {};
    for (const e of _entries.values()) {
      if (e.warm) warm++; else cold++;
      const f = families[e.family] || (families[e.family] = { warm: 0, cold: 0, frames: 0 });
      if (e.warm) f.warm++; else f.cold++;
      f.frames += e.frames;
    }
    let done = 0;
    for (const e of _entries.values()) if (e.done) done++;
    return {
      total: _entries.size, warm, cold, families, done,
      timebase: _mode() === MODE_CLOCK ? 'CLOCK (wall time)' : 'TICK (per callback)',
      nominalHz: _nominalHz(),
      ticks: _ticks, advances: _advances, lastN: _lastN,
      // → co_anim-ops.md#census
      warmPct: _entries.size ? +(100 * warm / _entries.size).toFixed(1) : 0,
    };
  },

  get entries() {
    return [..._entries.values()].map(e => ({
      key: e.key, family: e.family, frames: e.frames,
      step: +e.step.toFixed(4), hz: +_hzOf(e).toFixed(2), loop: e.loop,
      index: e.index, state: e.done ? 'DONE' : (e.warm ? 'WARM' : 'COLD'),
    }));
  },

  get rows() {
    const out = {};
    for (const e of _entries.values()) {
      out[e.key] = `${e.done ? 'DONE' : (e.warm ? 'WARM' : 'COLD')} ${e.index}/${e.frames}`;
    }
    return out;
  },

  reset() { _entries.clear(); _advances = 0; _ticks = 0; _lastN = 0; _modeWas = -1; _nominalWas = -1; },
};

if (typeof window !== 'undefined') window._AnimOps = AnimOps;

export default AnimOps;
