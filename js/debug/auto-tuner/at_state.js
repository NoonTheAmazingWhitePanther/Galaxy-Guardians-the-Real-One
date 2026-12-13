// → at_state.md#file
// @role: the live state, the ledger, load/save to its own vault, and start/stop/toggle

import { Benchmark } from '../de_benchmark.js';
import { FutureCache } from '../../core/co_future-cache.js';
import { STORAGE_KEY, LIVE_EXCLUDE } from './at_consts.js';
export const STATE = {
  enabled: false,
  // → at_state.md#state
  ledger: {},
  _phase:   'cooldown',
  _t0:      0,
  _frames:  0,
  _baseline: 0,
  _trialKnob: null,
  _weird: null,
  _weirdQueued: 0,
  _weirdOneShot: false,
  _roundCount: 0,
  weirdHistory: [],
  _rafId:    0,
  _lastRescue: 0,
  lastVerdict: '—',

  load() {
    try {
      const raw = (typeof localStorage !== 'undefined') && localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        this.ledger = data?.ledger || {};
        this.weirdHistory = data?.weirdHistory || [];
      }
    } catch (e) { console.warn('[AutoTuner] load failed', e); }
  },
  save() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        generated: new Date().toISOString(),
        signature: Benchmark.signature(),
        ledger:    this.ledger,
        weirdHistory: this.weirdHistory.slice(-30),
      }));
    } catch (e) { console.warn('[AutoTuner] save failed', e); }
  },

  toggle() { this.enabled ? this.stop() : this.start(); return this.enabled; },

  start() {
    if (this.enabled) return;
    this.enabled = true;
    this.load();
    this._enterPhase('cooldown');
    this._rafId = requestAnimationFrame(this._loop);
    console.log('[AutoTuner] AUTOMATIC on — the governor tunes itself live');
  },

  stop() {
    if (!this.enabled) return;
    this._revertTrial();                  // → at_state.md#stop
    this.enabled = false;
    cancelAnimationFrame(this._rafId);
    this.save();
    console.log('[AutoTuner] AUTOMATIC off');
  },

  _livePool() {
    return Benchmark.tunableKeys().filter(k => !LIVE_EXCLUDE.has(k));
  },

  _flushFutures() {
    try { FutureCache.invalidate(); } catch (_) {}
  },
};
