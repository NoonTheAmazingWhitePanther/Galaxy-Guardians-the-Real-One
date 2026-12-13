// → he_sweep.md#file
// @role: STAGE 3 — with a ceiling known, turn every knob that has a range AT THAT LOAD and record
// what it buys in whole refresh beats. This is the auto-tuner's input. Part of hello

import { ManualOverrides } from '../../../core/co_governor.js';
import { KnobList } from '../../../ui/maps/ma_knob-list.js';
import { _f, _pad } from '../ai_util.js';

const SWEEP_SETTLE = 24;
const SWEEP_FRAMES = 90;
const SWEEP_MAX_MS = 5000;

// → he_sweep.md#noise-floor
// A knob has to beat the instrument to count. Established from the anchor's own spread, not
// declared: if a fixed configuration wanders by 0.4ms between samples, a 0.3ms "win" is weather.
const MIN_EFFECT_MS = 0.40;

export const HELLO_SWEEP = {

  // → he_sweep.md#sweep
  // AT LOAD, NOT EMPTY. A knob that governs work proportional to particles shows nothing on an
  // empty stage — sweeping at zero load is how a live knob gets filed as dead wiring.
  async _sweepAtLoad(Sim, bodies) {
    let cat = [];
    try { cat = KnobList.list() || []; } catch (_) {}
    if (!cat.length) { this._say('KnobList is empty \u2014 nothing to sweep', 'bad'); return null; }

    Sim.reset();
    if (bodies > 0) Sim.spawn(bodies);
    await this._sample(SWEEP_SETTLE, 2500);

    // → he_sweep.md#reference
    // The reference is re-taken as the sweep runs; its drift is the throttle, same law as prime.
    const leg = async () => {
      const raw = await this._sample(SWEEP_FRAMES, SWEEP_MAX_MS);
      return { ...this._measure(raw), ...this._primeBeats(raw.dt) };
    };
    const ref0 = await leg();
    const live = [], dead = [], skipped = [];
    let n = 0, refLast = ref0;

    for (const k of cat) {
      if (this._stopped) { skipped.push('(stopped by user)'); break; }
      const key = k.key, spec = k.spec || {};
      const lo = Number.isFinite(+spec.min) ? +spec.min : null;
      const hi = Number.isFinite(+spec.max) ? +spec.max : null;
      if (lo === null || hi === null || lo === hi) { skipped.push(`${key} (no range)`); continue; }

      const wasMan = ManualOverrides.isManual(key);
      // .base(), NOT .get() — see ai_stats.md#base-restore. Sixth site found
      // in the same after-the-fact sweep.
      const wasVal = ManualOverrides.base(key, null);
      try {
        ManualOverrides.setMachine(key, lo);
        await this._sample(SWEEP_SETTLE, 2000);
        const A = await leg();
        ManualOverrides.setMachine(key, hi);
        await this._sample(SWEEP_SETTLE, 2000);
        const B = await leg();

        // → he_sweep.md#verdict
        // MILLISECONDS FOR THE SIZE, BEATS FOR THE MEANING. A 3ms win that never removes a
        // dropped refresh changed a number and not the picture; a 1ms win that does is the one
        // worth keeping. Both are printed so the two can disagree in the open.
        const d = B.avg - A.avg;
        const db = B.dropped - A.dropped;
        const row = '  ' + _pad(key, 24) + _pad(lo, 8) + '\u2192' + _pad(hi, 8) +
                    _pad((d >= 0 ? '+' : '') + _f(d) + 'ms', 11) +
                    _pad((db >= 0 ? '+' : '') + db + ' drops', 12);
        (Math.abs(d) < MIN_EFFECT_MS && db === 0 ? dead : live)
          .push(row + (db < 0 ? ' \u2190 buys beats' : d < 0 ? ' cheaper, same beats' : ''));
      } catch (e) {
        skipped.push(`${key} (${e?.message || 'error'})`);
      } finally {
        try { wasMan ? ManualOverrides.setMachine(key, wasVal) : ManualOverrides.reset(key); } catch (_) {}
      }

      // → he_sweep.md#drift
      if (++n % 8 === 0) {
        refLast = this._measure(await this._sample(SWEEP_FRAMES, SWEEP_MAX_MS));
        const drift = ref0.avg > 0 ? refLast.avg / ref0.avg : 1;
        if (drift >= 1.25) {
          skipped.push(`(ABANDONED at knob ${n} \u2014 reference drifted \u00d7${drift.toFixed(2)}, the phone throttled)`);
          break;
        }
      }
    }

    const drift = ref0.avg > 0 ? refLast.avg / ref0.avg : 1;
    return { live, dead, skipped, ref0, refLast, drift, bodies, swept: n };
  },

  _sweepReport(r) {
    if (!r) return;
    return [
      `LOAD         ${r.bodies} bodies \u00b7 ${r.swept} knobs turned`,
      `REFERENCE    ${_f(r.ref0.avg)}ms \u2192 ${_f(r.refLast.avg)}ms  (drift \u00d7${r.drift.toFixed(3)}) \u00b7 ${r.ref0.dropped} drops at the start`,
      r.drift >= 1.10 ? '! the device heated during the sweep \u2014 later knobs are measured against a slower phone' : '',
      '',
      `MOVED THE FRAME (${r.live.length})`,
      ...(r.live.length ? r.live : ['  (none)']),
      '',
      `NO MEASURABLE EFFECT (${r.dead.length}) \u2014 dead wiring, unreachable in this mode, or genuinely free`,
      ...(r.dead.length ? r.dead : ['  (none)']),
      ...(r.skipped.length ? ['', `SKIPPED (${r.skipped.length})`, ...r.skipped.map(s => '  ' + s)] : []),
      '',
      `noise floor ${_f(MIN_EFFECT_MS)}ms OR any change in dropped beats \u00b7 ${SWEEP_FRAMES} frames per leg`,
      'drops is refreshes owed and not delivered across the leg. Negative buys smoothness.',
    ].filter(Boolean).join('\n');
  },
};
