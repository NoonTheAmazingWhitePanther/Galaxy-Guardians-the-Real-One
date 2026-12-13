// → co_post-buffer.md#file
// @role: THE POST PROCESS BUFFER — the one seat between a finished result and the screen. It ALWAYS FETCHES, NEVER SENDS: a producer marks a result ready, this decides which beat it lands on, and prints what it decided

import { ManualOverrides } from './co_governor.js';
import { RenderPulse } from './co_render-pulse.js';

// → co_post-buffer.md#fetch-never-send
// THE DIRECTION IS THE DESIGN. If this module ever called a presenter, it
// would own the presenting, and every producer would have to hand over its
// draw call to keep the ordering honest. Instead the presenter asks — once,
// where it already stood — and gets a yes or a no. Nothing moves; a decision
// moves. That is why there is no canvas here and never should be: the second
// buffer already exists, it is the screen (re_partial.md#regions).

// → co_post-buffer.md#kinds
// THREE KINDS AND NOT ONE. An image races the beat, a line of text races the
// eye, a sound races nothing at all and must never be deferred for a region it
// does not occupy. Folding them into one queue is what made every producer
// invent its own timing in the first place.
export const KIND = { IMAGE: 'IMAGE', TEXT: 'TEXT', SOUND: 'SOUND' };
const _KINDS = new Set(Object.values(KIND));

const _EMA = 0.15;
const _SEED_MS = 0.05;

const _reg = new Map();   // → co_post-buffer.md#registry

// → co_post-buffer.md#knobs
const _on        = () => ManualOverrides.get('ppbOn', 0) >= 1;
const _padMs     = () => Math.max(0, Math.min(8, +ManualOverrides.get('ppbPadMs', 1.0) || 0));
const _adaptOn   = () => ManualOverrides.get('ppbAdapt', 1) >= 1;
const _window    = () => Math.max(8, Math.min(600, ManualOverrides.get('ppbLateWindow', 120) | 0));
const _maxDefers = () => Math.max(1, Math.min(600, ManualOverrides.get('ppbMaxDefers', 30) | 0));

// → co_post-buffer.md#budget
// THE BUDGET IS THE BEAT, LESS A PAD. Not a constant, because the beat is not
// a constant: at effectiveHz 30 the window is 33.3ms and at 60 it is 16.67.
// Borrowed whole from qo_cost._fitBudgetMs rather than re-derived, so the two
// lanes of one frame cannot disagree about how long that frame is.
function _budgetMs() {
  const iv = Number.isFinite(RenderPulse?.interval) ? RenderPulse.interval : 16.667;
  return Math.max(0.5, iv - _padMs());
}

export const PostBuffer = {
  _beat: 0,
  _admitted: 0,
  _deferred: 0,
  _late: 0,
  _lateRun: [],
  _lastBudget: 0,
  _lastSpent: 0,
  _lastAdmit: [],

  // → co_post-buffer.md#declare
  // A DEADLINE OF ZERO IS REFUSED. A registrant with no deadline cannot be
  // late, and a gate that cannot fail proves nothing (CLAUDE.md §5). Declaring
  // is how a producer states what it is racing; if it is racing nothing it does
  // not belong in a buffer whose only job is timing.
  declare(id, opts = {}) {
    if (!id || typeof id !== 'string') throw new Error('PostBuffer.declare needs an id');
    const kind = _KINDS.has(opts.kind) ? opts.kind : KIND.TEXT;
    const deadlineMs = +opts.deadlineMs;
    if (!Number.isFinite(deadlineMs) || deadlineMs <= 0) {
      throw new Error(`PostBuffer.declare(${id}): deadlineMs must be > 0`);
    }
    const e = _reg.get(id) || {
      id, ema: _SEED_MS, n: 0, landed: 0, deferred: 0, late: 0,
      worstLateMs: 0, lastLateMs: 0, defersInRow: 0,
      ready: false, payload: null, readyBeat: -1, readyAt: 0,
    };
    e.kind = kind;
    e.deadlineMs = deadlineMs;
    // → co_post-buffer.md#essential
    // ESSENTIAL IS NOT PRIORITY. It is a floor: a registrant marked essential
    // is never deferred for budget and never deferred for a region, because
    // the thing it prints is how anyone finds out the buffer is misbehaving.
    e.essential = !!opts.essential;
    e.rect = opts.rect || null;
    _reg.set(id, e);
    return e;
  },

  forget(id) { _reg.delete(id); },
  clear() { _reg.clear(); this._beat = 0; this._admitted = 0; this._deferred = 0; this._late = 0; this._lateRun = []; },

  // → co_post-buffer.md#ready
  // LAST WINS, ON PURPOSE. A producer that marks ready twice before a fetch has
  // produced two results and only the newer is true — queueing both would
  // present a stale picture in order to be fair to it.
  ready(id, payload = null, now = _now()) {
    const e = _reg.get(id);
    if (!e) return false;
    if (!e.ready) { e.readyBeat = this._beat; e.readyAt = now; }
    e.ready = true;
    e.payload = payload;
    return true;
  },

  isReady(id) { return !!_reg.get(id)?.ready; },
  get pending() { let n = 0; for (const e of _reg.values()) if (e.ready) n++; return n; },
  get registrants() { return _reg.size; },

  // → co_post-buffer.md#fetch
  // THE ONE DECISION, MADE ONCE PER BEAT. Admission is by predicted cost
  // against the beat's budget, oldest-waiting first, with two floors: an
  // essential registrant always lands, and one deferred more than ppbMaxDefers
  // times always lands. Without the second floor a cheap registrant behind an
  // expensive one starves silently, which on a phone reads as a bug in the
  // producer and never as a bug here.
  //
  // `regions` is READ, never written. A result bound to a screen rect waits for
  // the beat that repaints the region carrying it; a result bound to no rect —
  // text, sound — is never deferred for that reason.
  fetch(now = _now(), regions = null) {
    const out = [];
    const passthrough = !_on();
    const budget = _budgetMs();
    let spent = 0;
    let lateThisBeat = 0;

    const waiting = [];
    for (const e of _reg.values()) if (e.ready) waiting.push(e);
    waiting.sort((a, b) => (a.readyAt - b.readyAt) || (a.id < b.id ? -1 : 1));

    for (const e of waiting) {
      const ageMs = Math.max(0, now - e.readyAt);
      // → co_post-buffer.md#firstlands
      // THE THIRD FLOOR, AND THE GATE FOUND IT. A registrant that costs more
      // than a whole beat can never fit any budget, so with admission by cost
      // alone it is deferred forever and the buffer has become a wall — the
      // check caught exactly that, admitting 0 of 20 at 100ms into a 15.67ms
      // beat. The beat cannot be made longer, so the rule is that the oldest
      // waiter always lands: a beat always presents SOMETHING, and a result
      // too expensive for the window overruns it visibly rather than vanishing.
      const forced = e.essential || out.length === 0 || e.defersInRow >= _maxDefers();
      let admit = true;
      let why = 'ADMIT';

      // → co_post-buffer.md#regionabsolute
      // THE REGION GATE IS NOT A BUDGET GATE AND NOTHING OVERRIDES IT. Landing
      // a tile into a region this beat does not blit does not present it early,
      // it loses it: the pixels are written to a stage sub-rect that never
      // crosses to the screen, and the registrant is marked landed for a
      // picture nobody saw. The three floors below buy time; none of them can
      // buy address space.
      if (!passthrough && regions && e.rect && !_rectMeets(e.rect, regions)) {
        admit = false; why = 'REGION';
      } else if (!passthrough && !forced && spent + e.ema > budget) {
        admit = false; why = 'BUDGET';
      }

      if (admit) {
        const lateMs = Math.max(0, ageMs - e.deadlineMs);
        if (lateMs > 0) {
          e.late++; e.lastLateMs = lateMs; lateThisBeat++;
          if (lateMs > e.worstLateMs) e.worstLateMs = lateMs;
          this._late++;
        } else { e.lastLateMs = 0; }
        e.landed++; e.defersInRow = 0; e.ready = false;
        this._admitted++;
        spent += e.ema;
        out.push({ id: e.id, kind: e.kind, payload: e.payload, ageMs, lateMs, why: forced && !passthrough ? 'FORCED' : why });
        e.payload = null;
      } else {
        e.deferred++; e.defersInRow++; this._deferred++;
      }
    }

    this._lastBudget = budget;
    this._lastSpent = spent;
    this._lastAdmit = out.map(o => o.id);
    this._lateRun.push(lateThisBeat > 0 ? 1 : 0);
    while (this._lateRun.length > _window()) this._lateRun.shift();
    this._beat++;
    if (_adaptOn() && !passthrough) this._adapt();
    return out;
  },

  // → co_post-buffer.md#spend
  // WHAT IT ACTUALLY COST, recorded after the fact by whoever presented it.
  // The EMA that admits is the EMA this writes; a prediction never checked
  // against a measurement is a guess with a decimal point.
  spend(id, ms) {
    const e = _reg.get(id);
    if (!e || !Number.isFinite(ms)) return;
    e.ema += (ms - e.ema) * _EMA;
    e.n++;
  },

  // → co_post-buffer.md#adapt
  // ONE ADAPTER, NOT ONE PER PANEL. rp_checkup.js exists because ADAPT, M1 and
  // RED each inventing a clock was a fault; thirty registrants each inventing
  // one would be the same fault thirty times, and paid every frame forever
  // (CLAUDE.md §6 — fix floors).
  //
  // It steers ONE number: the pad. A late run means the beat is being missed
  // near its end, so more of the beat is reserved; a clean run gives it back.
  // It never turns a registrant off, because a result nobody sees is not a
  // faster result, it is a missing one.
  _adapt() {
    const w = this._lateRun;
    if (w.length < 8) return;
    let hot = 0;
    for (const v of w) hot += v;
    const rate = hot / w.length;
    const pad = _padMs();
    if (rate > 0.20 && pad < 8) ManualOverrides.set('ppbPadMs', +(pad + 0.25).toFixed(2));
    else if (rate < 0.02 && pad > 0) ManualOverrides.set('ppbPadMs', +Math.max(0, pad - 0.1).toFixed(2));
  },

  // → co_post-buffer.md#starved
  // WHAT ppbMaxDefers IS FOR, MADE VISIBLE. With oldest-waiting-first and the
  // first-lands floor, budget starvation is structurally hard to reach — but a
  // region-blocked registrant can wait indefinitely and must never be forced.
  // So the knob's real job is to NAME that, not to break it: past the floor a
  // registrant is reported starved and the report says so out loud.
  get starved() {
    const cap = _maxDefers();
    const out = [];
    for (const e of _reg.values()) if (e.defersInRow >= cap) out.push(e.id);
    return out;
  },

  get lateRate() {
    if (!this._lateRun.length) return 0;
    let hot = 0;
    for (const v of this._lateRun) hot += v;
    return hot / this._lateRun.length;
  },

  // → co_post-buffer.md#report
  // THE TEXT IS THE SHIPPING CONDITION, not a debug extra. A buffer that
  // cannot say what it deferred and by how much it was late is a claim about
  // smoothness with nothing behind it. One line per registrant, fixed columns,
  // readable on a phone and diffable in Node.
  report() {
    const lines = [];
    lines.push(`POST BUFFER  ${_on() ? 'ON' : 'OFF (pass-through)'}  beat ${this._beat}`);
    lines.push(`budget ${this._lastBudget.toFixed(2)}ms  spent ${this._lastSpent.toFixed(2)}ms  pad ${_padMs().toFixed(2)}ms  adapt ${_adaptOn() ? 'ON' : 'OFF'}`);
    lines.push(`landed ${this._admitted}  deferred ${this._deferred}  late ${this._late}  late-rate ${(this.lateRate * 100).toFixed(1)}%`);
    const st = this.starved;
    lines.push(`starved (past ppbMaxDefers=${_maxDefers()}): ${st.length ? st.join(',') : 'none'}`);
    lines.push('id                   kind   due    ema    landed  defer  late  worst');
    for (const e of [..._reg.values()].sort((a, b) => (a.id < b.id ? -1 : 1))) {
      lines.push([
        e.id.padEnd(20).slice(0, 20),
        e.kind.padEnd(6),
        `${e.deadlineMs}`.padStart(5),
        e.ema.toFixed(2).padStart(6),
        `${e.landed}`.padStart(7),
        `${e.deferred}`.padStart(6),
        `${e.late}`.padStart(5),
        `${e.worstLateMs.toFixed(1)}`.padStart(6),
      ].join(' '));
    }
    if (_reg.size === 0) lines.push('(no registrants)');
    return lines.join('\n');
  },

  get debugInfo() {
    return {
      on: _on(),
      registrants: _reg.size,
      pending: this.pending,
      beat: this._beat,
      budgetMs: +this._lastBudget.toFixed(3),
      spentMs: +this._lastSpent.toFixed(3),
      padMs: _padMs(),
      landed: this._admitted,
      deferred: this._deferred,
      late: this._late,
      lateRate: +(this.lateRate * 100).toFixed(1) + '%',
      lastAdmit: this._lastAdmit.join(',') || '—',
      starved: this.starved.join(',') || 'none',
      // THE HONEST LIMIT. This schedules; it does not draw. Nothing here makes
      // a presenter cheaper, and no figure in this module has been measured on
      // the POCO. Cost of the buffer itself: UNKNOWN.
      saves: 'ordering and deadlines only — no presenter is made cheaper',
    };
  },
};

// → co_post-buffer.md#rectmeets
// CSS PIXELS, the same unit Partial.rect speaks (re_cull.js#file), so the two
// can be compared without a conversion nobody would remember to keep.
function _rectMeets(rect, regions) {
  for (const r of regions) {
    if (rect.x < r.x + r.w && rect.x + rect.w > r.x &&
        rect.y < r.y + r.h && rect.y + rect.h > r.y) return true;
  }
  return false;
}

function _now() {
  return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
}

// → co_post-buffer.md#handle
if (typeof window !== 'undefined') window._PostBuffer = PostBuffer;
export default PostBuffer;
