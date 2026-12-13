// → fc_query.md#file
// @role: what the cache can answer WITHOUT advancing — the read side, safe to call from anything that must not move the playhead
import { state } from '../co_state.js';

export const query = {
  get bufferedAhead() {
    return this._frontierTick - this._playheadTick;
  },

  // → fc_query.md#query

  get playheadTick() { return this._playheadTick; },

  get frontierTick()  { return this._frontierTick; },

  get bufferedRange() {
    return { from: this._playheadTick + 1, to: this._frontierTick };
  },

  get active() {
    return state.bodies.length > 0;
  },

  get hasNext() {
    return this.active && this._buffer.has(this._playheadTick + 1);
  },

  get hitRateLabel() {
    const total = this._hits + this._misses;
    if (total === 0) return '—';
    return `${Math.round((this._hits / total) * 100)}%`;
  },

  get phantomLabel() {
    if (this._phantoms === 0) return '0';
    const pct = this._misses ? Math.round((this._phantoms / this._misses) * 100) : 100;
    return `${this._phantoms} (${pct}%)`;
  },

  get hitsMissesLabel() {
    return `${this._hits} / ${this._misses}`;
  },

  get debugInfo() {
    return {
      playhead: this._playheadTick,
      frontier: this._frontierTick,
      ahead: this.bufferedAhead,
      hitRate: this.hitRateLabel,
      hitsMisses: this.hitsMissesLabel,
      hits: this._hits,
      misses: this._misses,
      phantoms: this._phantoms,
      phantomRate: this.phantomLabel,
      packed: this.packed ? 1 : 0,
      bufferMB: +(this._bytes / (1024 * 1024)).toFixed(1),
    };
  },
};
