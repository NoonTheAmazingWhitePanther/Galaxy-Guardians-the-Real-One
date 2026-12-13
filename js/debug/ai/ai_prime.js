// → ai_prime.md#file
// @role: THE PRIME TEST — the largest particle count this device holds at its OWN refresh, found by ladder
// and bisect, and corrected for thermal drift. Every other measurement is a detail of this one

import { ScreenGov } from '../../core/co_governor.js';
import { state } from '../../core/co_state.js';
import { _n, _f, _pad } from './ai_util.js';

const LS_PRIME = 'gg-prime-result';

// → ai_prime.md#constants
// THESE ARE CONSTANTS, NOT KNOBS. The instrument is not tunable by the thing it measures —
// a governor with a lever on the sample size can buy a better score by looking less hard.
const SETTLE_FRAMES  = 30;
const SAMPLE_FRAMES  = 150;
const SAMPLE_MAX_MS  = 7000;
const SETTLE_MAX_MS  = 2500;

// → ai_prime.md#beats
// MEASURED IN BEATS, NOT MILLISECONDS. On a vsync-locked display a frame cannot take an arbitrary
// time — it takes ONE refresh interval, or two, or three. An 11.3ms frame on a 90Hz panel is a
// perfectly on-time beat with jitter on it; scoring it against an 11.11ms ceiling in milliseconds
// calls it a miss and inflates the failure rate. Round dt to whole beats and the question becomes
// exact: how many refreshes did this frame consume, and how many did it owe?
const JITTER_GRACE   = 0.35;   // → ai_prime.md#jitter-grace

// → ai_prime.md#late-tolerance
// A frame that consumes more beats than the target owes is LATE. This is the fraction allowed.
const LATE_TOLERANCE = 0.05;

// → ai_prime.md#judder
// A target that is not an integer divisor of the panel CANNOT be smooth. 60fps on a 90Hz panel
// needs alternating one-beat and two-beat frames: it averages 16.67ms, graphs as a clean 60, and
// reads on the thumb as a stutter. The honest rates on any panel are hz, hz/2, hz/3 …
const JUDDER_EPS = 0.02;

// → ai_prime.md#anchor
// THE ANCHOR. An hour of load down-clocks a budget phone, so a ladder walked in order returns a
// beautiful and entirely false ranking in which later is always worse. One fixed rung is re-run
// every ANCHOR_EVERY trials; the rise in ITS p95 is the throttle curve and nothing else.
const ANCHOR_EVERY   = 4;
const ANCHOR_BODIES  = 12;
const THROTTLE_WARN  = 1.10;
const THROTTLE_VOID  = 1.25;

// → ai_prime.md#ladder
// Doubling from one. The last device figure was 20.7fps at 120 bodies against a 16.67ms ceiling —
// a ~3x gap — so the answer is expected LOW and the ladder must be fine where the answer lives.
const LADDER = [1, 2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 176, 240, 320, 440, 600, 800];

export const prime = {

  // → ai_prime.md#count
  // FREE, AND OFF THE FRAME PATH. PhysicsCounter would answer this too, but arming it makes every
  // add() stop being a no-op — the instrument would change the experiment (ru_01). This walks the
  // array we already hold, between samples, never during one.
  _primeCount() {
    const bodies = state?.bodies;
    if (!Array.isArray(bodies)) return { bodies: null, particles: null };
    let p = 0;
    for (const b of bodies) p += (b && b.particles) ? b.particles.length : 0;
    return { bodies: bodies.length, particles: p };
  },

  _primeDoor() {
    const S = (typeof window !== 'undefined') && window.Sim;
    if (!S || typeof S.spawn !== 'function' || typeof S.reset !== 'function') return null;
    return S;
  },

  // → ai_prime.md#trial
  // One rung: return to base, spawn, settle, sample. RETURNING TO BASE EVERY TIME is the whole
  // reason this is trustworthy — a ladder that adds to the previous rung measures the history of
  // the run, not the rung.
  async _primeTrial(Sim, want) {
    Sim.reset();
    if (want > 0) Sim.spawn(want);
    await this._sample(SETTLE_FRAMES, SETTLE_MAX_MS);
    const raw = await this._sample(SAMPLE_FRAMES, SAMPLE_MAX_MS);
    const st  = this._measure(raw);
    const cnt = this._primeCount();
    const b = this._primeBeats(raw.dt);
    return {
      want, ...cnt, ...st, ...b,
      void: raw.hidden === true,
      pass: !raw.hidden && b.p95beats <= this._primeNeed() && b.late <= LATE_TOLERANCE,
    };
  },

  // → ai_prime.md#need
  // How many refresh intervals one frame is ALLOWED to consume at the requested target.
  // 90Hz asked for 90 owes 1 beat; asked for 45 owes 2; asked for 30 owes 3.
  _primeNeed() {
    const hz = this._primePanel();
    return Math.max(1, Math.round(hz / this._primeTarget()));
  },

  // → ai_prime.md#beats
  _primeBeats(dt) {
    const v = 1000 / this._primePanel();
    const need = this._primeNeed();
    if (!dt.length) return { beats: [], p95beats: 99, late: 1, dropped: 0 };
    // JITTER_GRACE, not round(): a frame at 1.34 beats is a jittery single, not a rounded-up miss.
    const beats = dt.map(d => Math.max(1, Math.floor(d / v + (1 - JITTER_GRACE))));
    const s = [...beats].sort((a, b) => a - b);
    return {
      beats,
      p95beats: s[Math.min(s.length - 1, Math.floor(s.length * 0.95))],
      late: beats.filter(x => x > need).length / beats.length,
      dropped: beats.reduce((a, x) => a + Math.max(0, x - need), 0),
    };
  },

  // → ai_prime.md#panel
  _primePanel() { return Math.max(1, Math.min(240, ScreenGov?.hz || 60)); },

  // → ai_prime.md#target
  // Defaults to the panel. `prime 45` asks a different question of the same glass.
  _primeTarget() { return this._primeWant || this._primePanel(); },

  // → ai_prime.md#ceiling
  // READ THE PANEL, NEVER ASSUME 60. A 90Hz or 120Hz device asked to prove 60 would pass
  // trivially and the answer would be about a number this file invented.
  //
  // ScreenGov.hz AND NOT ScreenGov.effectiveHz. effectiveHz is min(panel, screenTargetFps) and
  // screenTargetFps IS A KNOB — an auto-tuner holding that lever could lower the target until
  // every rung passed and report a triumph. The instrument must not be tunable by the thing it
  // measures. The panel is a fact about glass; the target is an opinion.
  _primeCeiling() {
    const hz = Math.max(1, Math.min(240, ScreenGov?.hz || 60));
    return 1000 / hz;
  },

  // → ai_prime.md#throttled-target
  // If the engine has been TOLD to aim lower than the glass, every rung is being rendered to a
  // slower clock than the one it is judged against. That is not a failure, but a result that does
  // not say so is a lie by omission.
  _primeTargetNote() {
    const hz = ScreenGov?.hz || 60;
    const eff = ScreenGov?.effectiveHz ?? hz;
    return eff < hz
      ? `screenTargetFps holds the engine at ${eff}fps against a ${hz}Hz panel \u2014 the load was rendered to the slower clock`
      : null;
  },

  _primeRow(t) {
    return '  ' + _pad(t.want, 6) + _pad(t.particles ?? '?', 9) +
           _pad(_f(t.p95) + 'ms', 9) + _pad(t.p95beats + '\u00d7', 6) +
           _pad((100 * t.late).toFixed(1) + '%', 8) + _pad(t.dropped ?? 0, 7) +
           (t.void ? 'VOID' : t.pass ? 'hold' : 'MISS');
  },

  async cmd_prime(a) {
    const sub = (a[0] || '').toLowerCase();
    if (sub === 'last') return this._primeLast();

    if (this._busy) return this._say('a measurement is already running', 'bad');
    const Sim = this._primeDoor();
    if (!Sim) return this._say('no spawn/reset door on window.Sim \u2014 the prime test cannot drive the world', 'bad');

    // → ai_prime.md#refusal
    // THE ENGINE MUST BE TRYING. If screenTargetFps is held below the panel, every rung is
    // rendered to a slower clock than the one it is judged against and every verdict is a
    // category error. 1.019 shipped a run like this: 30fps target, 90Hz glass, NONE at any load.
    // That is not a result. The test REFUSES rather than printing a number that means nothing.
    const panel = this._primePanel();
    const eff = ScreenGov?.effectiveHz ?? panel;
    if (eff < panel - 0.5) {
      return this._say(
        `refusing: screenTargetFps holds the engine at ${eff}fps against a ${panel}Hz panel.\n` +
        `  Judged against the glass, every rung would miss for a reason that is not load.\n` +
        `  Release it \u2014  knob screenTargetFps auto  \u2014 then run prime again.\n` +
        `  (fps-piano writes this knob; a Piano session left it set.)`, 'bad');
    }

    // → ai_prime.md#want
    const askFps = _n(sub, 0);
    this._primeWant = (askFps >= 15 && askFps <= 240) ? askFps : panel;
    const ratio = panel / this._primeWant;
    const judder = Math.abs(ratio - Math.round(ratio)) > JUDDER_EPS;

    const ceil = this._primeCeiling();
    const hz   = Math.round(1000 / ceil);

    // → ai_prime.md#freeze
    // PIN THE PANEL FOR THE RUN. A sample window is longer than ScreenGov's 2s
    // evaluation period, so an unfrozen detector can move the ceiling partway
    // through the rung being judged against it — and the verdict would then be
    // about the detector rather than the load. ru_01. Optional-called so a
    // harness with a stub governor still runs.
    try { ScreenGov.freeze?.(); } catch (_) {}
    this._primeDetectorAtStart = { changes: ScreenGov?._changes ?? 0, rejected: ScreenGov?._rejected ?? 0 };

    this._busy = true;
    this._stopped = false;

    const trials = [];
    const anchors = [];
    let sinceAnchor = 0;

    const runAnchor = async () => {
      const t = await this._primeTrial(Sim, ANCHOR_BODIES);
      anchors.push(t);
      sinceAnchor = 0;
      const drift = anchors[0].p95 > 0 ? t.p95 / anchors[0].p95 : 1;
      if (anchors.length > 1 && drift >= THROTTLE_WARN) {
        this._say(`  \u26a0 anchor drifted \u00d7${drift.toFixed(2)} \u2014 the device is heating`, 'bad');
      }
      return drift;
    };

    try {
      this._say(`\u25b6 PRIME \u2014 ${this._primeWant}fps on a ${panel}Hz panel \u00b7 ${this._primeNeed()} beat(s) per frame \u00b7 ${(100 * LATE_TOLERANCE).toFixed(0)}% late allowance`, 'good');
      if (judder) {
        this._say(`  \u26a0 ${this._primeWant} is not a divisor of ${panel} \u2014 THIS RATE CANNOT BE SMOOTH.`, 'bad');
        this._say(`    It needs alternating beat lengths: it averages correctly and stutters on the thumb.`, 'bad');
        this._say(`    Honest rates here: ${[1,2,3,4].map(d => Math.round(panel/d)).join(', ')}`, 'bad');
      }

      // → ai_prime.md#floor
      // THE EMPTY WORLD FIRST. If the device misses its own refresh with nothing in it, the cost
      // is chrome and compositor, not physics, and no amount of particle-hunting will find it.
      // That outcome is an ANSWER and the run reports it rather than climbing a ladder for an hour.
      const floor = await this._primeTrial(Sim, 0);
      trials.push(floor);
      this._say(this._primeRow(floor));
      if (!floor.pass && !floor.void) {
        return this._primeReport(trials, anchors, ceil, hz, 0,
          'THE EMPTY WORLD ALREADY MISSES. The ceiling is not physics \u2014 measure the chrome.');
      }

      await runAnchor();

      // → ai_prime.md#climb
      let lastPass = 0, firstFail = null;
      for (const want of LADDER) {
        if (this._stopped) break;
        const t = await this._primeTrial(Sim, want);
        trials.push(t);
        this._say(this._primeRow(t));
        if (t.void) { this._say('  sample void \u2014 app was backgrounded, rung discarded', 'bad'); continue; }
        if (t.pass) lastPass = want;
        else { firstFail = want; break; }
        if (++sinceAnchor >= ANCHOR_EVERY) {
          const d = await runAnchor();
          if (d >= THROTTLE_VOID) {
            return this._primeReport(trials, anchors, ceil, hz, lastPass,
              `RUN VOID \u2014 anchor drifted \u00d7${d.toFixed(2)}. The phone throttled past the point where rungs are comparable. Cool it and run again.`);
          }
        }
      }

      // → ai_prime.md#bisect
      // Bisect only between a rung that held and the one that missed. Bisect assumes a stable
      // predicate, and the anchor is what earns that assumption — without it the search would be
      // chasing an answer that moves under it.
      if (firstFail !== null && !this._stopped) {
        let lo = lastPass, hi = firstFail;
        while (hi - lo > 1 && !this._stopped) {
          const mid = (lo + hi) >> 1;
          const t = await this._primeTrial(Sim, mid);
          trials.push(t);
          this._say(this._primeRow(t));
          if (t.void) break;
          if (t.pass) lo = mid; else hi = mid;
        }
        lastPass = lo;
      }

      // → ai_prime.md#confirm
      // ONE RUN IS NOT A RESULT. The winning rung is re-measured; if the repeat misses, the answer
      // is the repeat, not the win. A ladder that never re-checks reports its luckiest sample.
      let confirm = null;
      if (lastPass > 0 && !this._stopped) {
        this._say('  confirming\u2026');
        confirm = await this._primeTrial(Sim, lastPass);
        trials.push(confirm);
        this._say(this._primeRow(confirm));
      }
      await runAnchor();

      const note = this._stopped ? 'STOPPED BY USER \u2014 the ladder did not finish, so this is a floor and not the answer.'
        : (confirm && !confirm.pass) ? 'THE CONFIRM MISSED. The winning rung did not repeat \u2014 treat the figure as the optimistic edge.'
        : null;
      this._primeReport(trials, anchors, ceil, hz, lastPass, note, confirm);

    } catch (e) {
      this._say('! ' + (e?.message || 'prime failed'), 'bad');
    } finally {
      try { ScreenGov.thaw?.(); } catch (_) {}
      this._busy = false;
      this._stopped = false;
    }
  },

  // → ai_prime.md#detector-note
  // A CORRECTION TO THE RECORD. ai_prime.md said at 1.020 that ScreenGov.hz was
  // "a fact about glass, not assumed". THAT WAS WRONG. It is an inference from
  // our own frame deltas, and it can be wrong in exactly the situation a
  // benchmark creates — which is how the 90/45 oscillation got in. It remains
  // the best number available and it is still an estimate, so the run SAYS SO
  // and prints what the detector did while it was pinned.
  _primeDetectorNote() {
    const G = (typeof ScreenGov === 'object' && ScreenGov) || null;
    if (!G) return [];
    const a = this._primeDetectorAtStart || { changes: 0, rejected: 0 };
    const rej = (G._rejected ?? 0) - a.rejected;
    const chg = (G._changes ?? 0) - a.changes;
    const out = [
      `             the panel is an ESTIMATE from p10 of our own deltas, pinned for this run`,
    ];
    if (rej > 0) out.push(
      `             \u26a0 ${rej} reading(s) matched no panel rate during the run` +
      (G._lastReject ? ` (last ${Number(G._lastReject).toFixed(1)})` : '') +
      ` \u2014 the app was late, the glass did not change`);
    if (chg > 0) out.push(
      `             \u26a0 the panel COMMITTED ${chg} change(s) during a frozen run \u2014 report this`);
    return out;
  },

  // → ai_prime.md#report
  _primeReport(trials, anchors, ceil, hz, bodies, note, confirm) {
    const best = confirm && confirm.pass ? confirm
      : [...trials].reverse().find(t => t.pass && t.want === bodies) || null;
    const particles = best ? best.particles : null;
    const drift = (anchors.length > 1 && anchors[0].p95 > 0)
      ? anchors[anchors.length - 1].p95 / anchors[0].p95 : null;

    const head =
      '  ' + _pad('bodies', 6) + _pad('particles', 9) + _pad('p95', 9) + _pad('beats', 6) + _pad('late', 8) + _pad('drops', 7) + 'verdict';

    const body = [
      head,
      '  ' + '-'.repeat(50),
      ...trials.map(t => this._primeRow(t)),
      '',
      `ANCHOR (${ANCHOR_BODIES} bodies, re-run every ${ANCHOR_EVERY} rungs)`,
      ...(anchors.length ? anchors.map((t, i) => `  #${i}  p95 ${_f(t.p95)}ms`) : ['  (none)']),
      drift ? `  drift \u00d7${drift.toFixed(3)} across the run` : '  drift  \u2014 (one anchor only)',
      '',
      `PANEL        ${hz}Hz \u2014 ceiling ${_f(ceil)}ms, INFERRED from frame deltas`,
      ...this._primeDetectorNote(),
      ...(this._primeTargetNote() ? [`TARGET       \u26a0 ${this._primeTargetNote()}`] : []),
      `TARGET       ${this._primeTarget()}fps \u2014 ${this._primeNeed()} refresh interval(s) per frame`,
      `VERDICT      p95 \u2264 ${this._primeNeed()} beat(s) AND \u2264 ${(100 * LATE_TOLERANCE).toFixed(0)}% of frames late`,
      'MEASURED IN BEATS. A vsync-locked frame costs one refresh or two, never 1.4 \u2014 milliseconds',
      'score jitter as failure. drops is refreshes owed and not delivered.',
      '',
      particles !== null
        ? `THE ANSWER   ${particles} particles (${bodies} bodies) held at ${this._primeTarget()}fps`
        : `THE ANSWER   NONE \u2014 this device does not hold ${this._primeTarget()}fps at any load tested`,
      '',
      'INDEXED BY PARTICLES. Body count is the dial that was turned; particles is the load that',
      'was carried. spawn draws random sizes, so particles-per-body drifts with the rung and a',
      'figure quoted per body is a figure about the random number generator.',
      ...(note ? ['', '! ' + note] : []),
    ].join('\n');

    this._report('PRIME', body);

    try {
      localStorage.setItem(LS_PRIME, JSON.stringify({
        at: Date.now(), hz, ceil, bodies, particles,
        drift, void: /VOID/.test(note || ''), note: note || null,
      }));
    } catch (_) {}

    return null;
  },

  // → ai_prime.md#last
  _primeLast() {
    let r = null;
    try { r = JSON.parse(localStorage.getItem(LS_PRIME) || 'null'); } catch (_) {}
    if (!r) return this._say('no prime result stored \u2014 run: prime', 'bad');
    const age = Math.round((Date.now() - r.at) / 60000);
    this._report('PRIME \u00b7 LAST', [
      `when         ${new Date(r.at).toLocaleString()}  (${age} min ago)`,
      `panel        ${r.hz}Hz \u2014 ceiling ${_f(r.ceil)}ms`,
      r.particles !== null
        ? `answer       ${r.particles} particles (${r.bodies} bodies)`
        : 'answer       NONE at any load tested',
      r.drift ? `throttle     \u00d7${r.drift.toFixed(3)} across the run` : 'throttle     \u2014',
      ...(r.note ? ['', '! ' + r.note] : []),
    ].join('\n'));
  },
};
