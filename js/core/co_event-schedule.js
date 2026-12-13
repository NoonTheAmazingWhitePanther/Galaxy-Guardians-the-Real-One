// → co_event-schedule.md#file
// @role: predict once, schedule, stop checking — a pair that will not meet for four hundred ticks sleeps until one tick before it does. Predicts EVENTS where FutureCache predicts STATE
import { QualityLadder } from './co_quality-ladder.js';

let _nextId = 1;

export const EventSchedule = {

  // → co_event-schedule.md#eventschedule
  _events: new Map(),

  stats: { scheduled: 0, fired: 0, invalidated: 0, rejected: 0 },

  schedule({ kind, pair, tickDue, p, corridor = [], lead = 1 }) {
    if (!QualityLadder.committable(p)) { this.stats.rejected++; return null; }
    const id = _nextId++;
    this._events.set(id, {
      id, kind, pair, tickDue, p, corridor,
      // → co_event-schedule.md#schedule
      wakeTick: tickDue - Math.max(1, lead),
      state: 'scheduled',
    });
    this.stats.scheduled++;
    return id;
  },

  due(tick) {
    const out = [];
    for (const e of this._events.values()) {
      if (e.state === 'scheduled' && tick >= e.wakeTick) { e.state = 'woken'; out.push(e); }
    }
    return out;
  },

  firing(tick) {
    const out = [];
    for (const e of this._events.values()) if (e.tickDue === tick) out.push(e);
    return out;
  },

  fire(id) {
    if (!this._events.delete(id)) return false;
    this.stats.fired++;
    return true;
  },

  invalidate(id, _reason = 'perturbed') {
    if (!this._events.delete(id)) return false;
    this.stats.invalidated++;
    return true;
  },

  forBody(bodyId) {
    const out = [];
    for (const e of this._events.values()) if (e.pair.includes(bodyId)) out.push(e);
    return out;
  },

  clear() { this._events.clear(); },

  get size() { return this._events.size; },

  describe(e, tick, ticksPerFrame = 1, frameMs = 16.7) {
    const ticksAway = e.tickDue - tick;
    const framesAway = ticksAway / Math.max(1, ticksPerFrame);
    return {
      ticksAway,
      framesAway,
      wallMs: framesAway * frameMs,
      tier: QualityLadder.tier(e.p),
    };
  },

  report(tick, ticksPerFrame = 1, frameMs = 16.7) {
    const s = this.stats;
    const lines = [
      `scheduled ${s.scheduled}  fired ${s.fired}  invalidated ${s.invalidated}  rejected ${s.rejected}`,
      `live      ${this.size} event(s)   commit bar P \u2265 ${QualityLadder.COMMIT}`,
      ``,
    ];
    if (!this.size) {
      lines.push('no live predictions.');
      lines.push('NOTE: nothing offers predictions yet \u2014 corridor invalidation');
      lines.push('is unbuilt and gated on a POCO reading. This module removes no');
      lines.push('check today; it holds the record and the wake.');
      return lines.join('\n');
    }
    for (const e of [...this._events.values()].sort((a, b) => a.tickDue - b.tickDue)) {
      const d = this.describe(e, tick, ticksPerFrame, frameMs);
      lines.push(
        `${String(e.kind).padEnd(10)} pair ${e.pair.join('\u2194')}  ` +
        `in ${d.ticksAway} ticks (~${d.wallMs.toFixed(0)} ms)  ` +
        `P=${e.p.toFixed(3)} ${d.tier}  ${e.state}`
      );
    }
    return lines.join('\n');
  },
};

if (typeof window !== 'undefined') window._EventSchedule = EventSchedule;
export default EventSchedule;
