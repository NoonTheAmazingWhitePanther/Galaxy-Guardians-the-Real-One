// → fc_play.md#file
// @role: advancing the playhead and recording the live tick. A played cached tick is NOT an approximation — it is byte-for-byte what the live tick would have produced
import { QueOps } from '../co_que-ops.js';
import { state } from '../co_state.js';
import { WRAP_MAX } from './fc_util.js';

export const play = {
  playNext() {
    const nextTick = this._playheadTick + 1;
    const cached = this._buffer.get(nextTick);
    if (!cached) {
      this._misses++;
      return false;
    }

    if (cached.kind === 'packed') {
      // → fc_play.md#playnext
      if (!this._materialize(cached)) {
        this.invalidate();
        this._misses++;
        this._phantoms++;
        return false;
      }
    } else {
      state.bodies = cached.bodies;
      this._liveGen = cached.gen ?? this._liveGen;
    }
    state.loose     = cached.loose;
    state.asteroids = cached.asteroids;
    state.astTimer  = cached.astTimer;

    if (cached.events.flashes.length) {
      for (let i = 0; i < cached.events.flashes.length; i++) {
        state.flashes.push(cached.events.flashes[i]);
      }
    }
    if (cached.events.queueOps.length) {
      for (let i = 0; i < cached.events.queueOps.length; i++) {
        QueOps.add(cached.events.queueOps[i]);
      }
    }

    this._buffer.delete(nextTick);
    this._bytes -= cached._sz || 0;
    this._playheadTick = nextTick;
    this._hits++;
    this._wrapGuard();
    return true;
  },

  // → fc_play.md#play

  recordLiveTick() {
    // → fc_play.md#recordlivetick
    if (!this.active) return;
    this._playheadTick++;
    if (this._frontierTick < this._playheadTick) {
      this._frontierTick = this._playheadTick;
    }
    this._wrapGuard();
  },

  _wrapGuard() {
    if (this._playheadTick < WRAP_MAX) return;
    this._buffer.clear();
    this._playheadTick = 0;
    this._frontierTick = 0;
    this._hits   = 0;
    this._misses = 0;
    this._ws = null; this._wsSig = null;
    this._bytes = 0;
  },

  invalidate() {
    this._buffer.clear();
    this._frontierTick = this._playheadTick;
    this._ws = null; this._wsSig = null;        // → fc_play.md#invalidate
    this._bytes = 0;
  },

  reset() {
    this._buffer.clear();
    this._frontierTick = 0;
    this._playheadTick = 0;
    this._hits = 0;
    this._misses = 0;
    this._phantoms = 0;
    this._ws = null; this._wsSig = null;
    this._liveGen = -1;
    this._bytes = 0;
  },
};
