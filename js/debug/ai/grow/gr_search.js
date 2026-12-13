// → gr_search.md#file
// @role: the measured search — floor, baseline, per-knob probe, joint verify. Part of grow

import { ManualOverrides } from '../../../core/co_governor.js';
import { KnobList } from '../../../ui/maps/ma_knob-list.js';
import { growVisualKnobs, GROW_HARD_MS } from './gr_plan.js';
import { beatsIn } from '../../piano/pi_core.js';

const SETTLE  = 20;
const FRAMES  = 72;
const LEG_MS  = 3500;

export const GROW_SEARCH = {

  // → gr_search.md#quality-index
  // 0..1, the mean position of every visual knob inside its own range. Inverted
  // knobs are flipped first, so "1" always means the prettiest end. This is the
  // number `quality` maximises and it is the only place quality is DEFINED.
  _growQuality(knobs) {
    if (!knobs.length) return 0;
    let sum = 0;
    for (const k of knobs) {
      let v = ManualOverrides.get(k.key, null);
      if (!Number.isFinite(v)) { const e = ManualOverrides[k.key]; v = e && typeof e === 'object' ? e.value : k.lo; }
      const t = (v - k.lo) / (k.hi - k.lo);
      sum += k.inverted ? 1 - t : t;
    }
    return Math.max(0, Math.min(1, sum / knobs.length));
  },

  // → gr_search.md#leg
  // ONE MEASUREMENT, EVERYTHING IT NEEDS. Every objective in gr_plan reads from
  // this shape, so a profile can never quietly score a field nobody measured.
  async _growLeg(target, knobs) {
    const raw = await this._sample(FRAMES, LEG_MS);
    const st  = this._measure(raw);
    const dt  = raw.dt || [];
    const sorted = [...dt].sort((a, b) => a - b);
    const p95 = sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] : st.avg;
    // ONE PRODUCER OF BEAT ARITHMETIC (pi_core.md#beatsin). This used to spell
    // out `1000 / hz` and `Math.round(d / beat)` inline — the same signature
    // beatFit carries, under no name at all, which is why check-piano-core
    // had to find it by shape.
    let dropped = 0;
    for (const d of dt) dropped += beatsIn(d, target.hz) - 1;
    const mean = st.avg || 1;
    const spread = sorted.length ? (sorted[sorted.length - 1] - sorted[0]) / mean : 0;
    return {
      avg: st.avg, p95, dropped, spread,
      beatsPerSec: 1000 / mean,
      quality: this._growQuality(knobs),
      thin: st.thin, n: st.n,
    };
  },

  // → gr_search.md#floor
  // WHAT CAN THIS DEVICE RESOLVE RIGHT NOW. Three identical bursts, nothing
  // changed. The spread between them IS the noise floor, and any knob whose
  // effect is smaller than it did not do anything — it was weather. Measured,
  // never declared: a declared floor is a number that survives a device change.
  async _growFloor(target, knobs) {
    const runs = [];
    for (let i = 0; i < 3; i++) runs.push(await this._growLeg(target, knobs));
    const avgs = runs.map(r => r.avg);
    return {
      ms: Math.max(...avgs) - Math.min(...avgs),
      base: runs[runs.length - 1],
      runs,
    };
  },

  // → gr_search.md#probe-knob
  // Try one knob at both ends and keep the end that scores better — IF it beats
  // the floor. Always restores, in `finally`, even when a leg throws: a search
  // that leaves a knob set on the way out has changed the machine it was asked
  // to describe.
  async _growProbe(k, target, knobs, floorMs, score) {
    const wasMan = ManualOverrides.isManual(k.key);
    // .base(), NOT .get() — see ai_stats.md#base-restore. Seventh site found
    // in the same after-the-fact sweep.
    const wasVal = ManualOverrides.base(k.key, null);
    try {
      ManualOverrides.setMachine(k.key, k.lo);
      await this._sample(SETTLE, 1500);
      const A = await this._growLeg(target, knobs);
      ManualOverrides.setMachine(k.key, k.hi);
      await this._sample(SETTLE, 1500);
      const B = await this._growLeg(target, knobs);

      const sA = score(A, target), sB = score(B, target);
      const better = sB > sA ? { at: k.hi, m: B, s: sB } : { at: k.lo, m: A, s: sA };
      const worse  = sB > sA ? { at: k.lo, m: A, s: sA } : { at: k.hi, m: B, s: sB };

      // → gr_search.md#floor-test
      // The frame-time difference must clear the floor OR the beat count must
      // actually change. A knob that moved the mean by less than the machine's
      // own wander, and dropped no fewer beats, is not evidence.
      const dMs = Math.abs(B.avg - A.avg);
      const dBeats = Math.abs(B.dropped - A.dropped);
      const real = dMs > floorMs || dBeats > 0;

      return { key: k.key, better, worse, dMs, dBeats, real, guessed: k.guessed };
    } finally {
      try { wasMan ? ManualOverrides.setMachine(k.key, wasVal) : ManualOverrides.reset(k.key); } catch (_) {}
    }
  },

  // → gr_search.md#search
  // THE SEARCH. Probes each knob alone, accepts the ones that clear the floor,
  // then applies the whole accepted set TOGETHER and measures once more.
  //
  // THE JOINT LEG IS NOT A FORMALITY. Knobs interact. Two that each buy 2ms
  // alone may buy 2ms together, because both were removing the same work. The
  // sum of individual wins is a PREDICTION; the joint leg is the result, and
  // where they disagree the joint leg wins and the report says by how much.
  async _growSearch(target, deadline, onStage) {
    const vis = growVisualKnobs();
    const knobs = vis.knobs;
    if (!knobs.length) return { error: 'the knob catalogue is empty — KnobList never loaded' };

    let cat = [];
    try { cat = KnobList.list() || []; } catch (_) {}
    const ranged = cat.filter(k => {
      const s = k.spec || {};
      return Number.isFinite(+s.min) && Number.isFinite(+s.max) && +s.min !== +s.max;
    }).map(k => ({ key: k.key, lo: +k.spec.min, hi: +k.spec.max, guessed: false }));

    onStage('floor');
    const floor = await this._growFloor(target, knobs);
    const score = target.profile.score;

    onStage('baseline');
    const baseline = await this._growLeg(target, knobs);
    const baseScore = score(baseline, target);

    // → gr_search.md#order
    // Visual knobs first. If the clock runs out, the run that was asked for is
    // the one that got measured — a quality search that spent its budget on
    // timing knobs and stopped before the visual ones answered nothing.
    const order = [...knobs, ...ranged.filter(r => !knobs.some(k => k.key === r.key))];

    const probed = [], accepted = [], rejected = [], unmeasured = [];
    onStage('sweep');

    for (let i = 0; i < order.length; i++) {
      if (this._stopped) { unmeasured.push(...order.slice(i).map(k => k.key)); break; }
      // → gr_search.md#deadline
      // Checked BEFORE the probe, against the time a probe actually takes. A
      // deadline checked after the fact is a deadline that is always overrun.
      if (Date.now() + 12000 > deadline) { unmeasured.push(...order.slice(i).map(k => k.key)); break; }
      onStage(`sweep ${i + 1}/${order.length} · ${order[i].key}`);
      let r;
      try { r = await this._growProbe(order[i], target, knobs, floor.ms, score); }
      catch (e) { rejected.push({ key: order[i].key, why: e?.message || 'error' }); continue; }
      probed.push(r);
      if (r.real && r.better.s > baseScore) accepted.push(r);
      else rejected.push({ key: r.key, why: r.real ? 'no better than baseline' : `under the floor (${r.dMs.toFixed(2)}ms < ${floor.ms.toFixed(2)}ms)` });
    }

    // → gr_search.md#joint
    onStage('joint verify');
    const applied = [];
    for (const a of accepted) {
      try { ManualOverrides.setMachine(a.key, a.better.at); applied.push(a); } catch (_) {}
    }
    await this._sample(SETTLE * 2, 3000);
    const joint = await this._growLeg(target, knobs);
    const jointScore = score(joint, target);
    const predicted = accepted.reduce((s, a) => s + (a.better.s - baseScore), 0) + baseScore;

    return {
      floor, baseline, baseScore, probed, accepted: applied, rejected, unmeasured,
      joint, jointScore, predicted,
      visualCount: knobs.length, guessedVisual: vis.byName,
      totalKnobs: order.length,
    };
  },
};
