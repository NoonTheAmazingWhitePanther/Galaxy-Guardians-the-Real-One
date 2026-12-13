// → ai_grow.md#file
// @role: GROW — one profile, one load, one target rate, measured for minutes and reported once on a
// cleared screen. The command that answers "what is the best knobbing on THIS device"

import { ManualOverrides, ScreenGov } from '../../core/co_governor.js';
import { state } from '../../core/co_state.js';
import { _f, _pad } from './ai_util.js';
import { GROW_PROFILES, GROW_BUDGET_MS, GROW_HARD_MS, growParse } from './grow/gr_plan.js';
import { GROW_SEARCH } from './grow/gr_search.js';

export const grow = {

  ...GROW_SEARCH,

  // → ai_grow.md#ticker
  // ONE ELEMENT, REWRITTEN. A ten-minute run that prints nothing looks like a
  // hang and gets killed at minute three; a run that prints a line per knob
  // writes hundreds of DOM nodes into the thing it is measuring. So: one node,
  // textContent replaced. ru_01 — this is the cheapest honest liveness there is,
  // and it is still not free, which is why it dies before the final leg.
  _growTick(text) {
    if (!this._log) return;
    if (!this._growTickEl || !this._growTickEl.isConnected) {
      this._growTickEl = document.createElement('div');
      this._growTickEl.style.cssText = 'margin:0 0 5px;white-space:pre-wrap;color:#7fd8ff;';
      this._log.appendChild(this._growTickEl);
    }
    this._growTickEl.textContent = text;
  },

  // → ai_grow.md#wipe
  // THE SCREEN IS CLEARED BEFORE THE RESULT, Noon's ruling. Everything the run
  // said while it ran was progress, not findings, and leaving it above the
  // verdict invites reading a settle message as a result.
  //
  // THE TRANSCRIPT IS TAKEN FIRST. `share` and `_transcript()` read this log, so
  // wiping without capturing would destroy the only record of a run that cost
  // ten minutes. It goes to _lastReport, which `share` already knows how to send.
  _growWipe() {
    this._growTickEl = null;
    if (this._log) while (this._log.firstChild) this._log.removeChild(this._log.firstChild);
  },

  // → ai_grow.md#cmd-grow
  async cmd_grow(a) {
    if (this._busy) return this._say('a measurement is already running', 'bad');

    const panelHz = this._primePanel();
    const t = growParse(a, panelHz);
    if (t.error) {
      return this._say(
        t.error + '\n  grow <profile> [Np] [Nhz]\n' +
        '  grow idle\n  grow best quality 50p 60hz\n  grow best power connected 120hz', 'bad');
    }

    const Sim = this._primeDoor();
    if (!Sim) return this._say('no spawn/reset door on window.Sim — grow cannot drive the world', 'bad');

    // → ai_grow.md#archive
    // REUSES hello's ARCHIVE, ru_08. There is one archiver in this project and
    // one localStorage key it writes to. A second copy here would be a second
    // producer of the same fact, and the two would drift the first time either
    // was touched — `hello restore` must bring back a grow run's damage too.
    const arc = this._helloArchive();
    if (!arc.ok) {
      return this._say(`refusing to start: the archive failed (${arc.why}).\n  Your tuning would be destroyed with no undo. Nothing was changed.`, 'bad');
    }

    const v = this._helloReset();
    if (!v.clean) {
      return this._report('GROW · RESET DID NOT TAKE', [
        `${v.survivors.length} knob(s) still MANUAL after a full release:`,
        ...v.survivors.map(s => '  ' + _pad(s.key, 24) + _pad(s.value, 10) + s.origin),
        '',
        'STOPPING. A search that starts from someone else\'s tuning reports that tuning',
        'as a discovery, and nothing about the output would look wrong.',
      ].join('\n'));
    }

    // ru_01, same ruling as hello and prime: a ceiling that moves mid-search
    // makes the result about the detector.
    try { ScreenGov.freeze?.(); } catch (_) {}

    this._busy = true;
    this._stopped = false;
    const t0 = Date.now();
    const deadline = t0 + GROW_BUDGET_MS;

    try {
      this._say(`▶ GROW · ${t.profile.name} · ${t.planets} planets · ${t.hz}Hz${t.hzFromPanel ? ' (real panel)' : ''}`, 'good');
      this._say(`  archived ${arc.bytes} bytes — \`hello restore\` brings your tuning back`);
      this._say('  the screen clears when the result is ready. `stop` ends it early.');

      Sim.reset();
      if (t.profile.idleMode) this._growIdleEnter();
      else if (t.planets > 0) Sim.spawn(t.planets);
      await this._sample(40, 3000);

      const elapsed = () => ((Date.now() - t0) / 1000).toFixed(0);
      const r = await this._growSearch(t, deadline, (stage) =>
        this._growTick(`  ${elapsed()}s · ${stage}`));

      if (r.error) { this._growWipe(); return this._report('GROW · CANNOT RUN', r.error); }

      this._growWipe();
      this._report(`GROW · ${t.profile.name}`, this._growReport(t, r, Date.now() - t0));

    } catch (e) {
      this._say('! ' + (e?.message || e), 'bad');
    } finally {
      this._busy = false;
      // ALWAYS, even on a throw. An idle run that exits leaving physics off has
      // not measured the engine, it has broken it, and the next thing anybody
      // runs reports a dead world as a fast one.
      if (t.profile.idleMode) this._growIdleExit();
      try { ScreenGov.unfreeze?.(); } catch (_) {}
    }
  },

  // → ai_grow.md#idle-enter
  // The whole mode, in two flags and a count. `physSpeed = 0` is the belt and
  // `paused` is the braces — mn_loop.js:99 needs only one, and setting both means
  // a future edit that drops either still leaves the physics tick off.
  _growIdleEnter() {
    this._growIdleWas = { paused: state.paused, physSpeed: state.physSpeed };
    state.paused = true;
    state.physSpeed = 0;
  },

  _growIdleExit() {
    const w = this._growIdleWas;
    if (!w) return;
    state.paused = w.paused;
    state.physSpeed = w.physSpeed;
    this._growIdleWas = null;
  },

  // → ai_grow.md#report
  _growReport(t, r, ms) {
    const L = [];
    const drift = r.jointScore - r.predicted;

    L.push(`${t.profile.name} · ${t.planets} planets · target ${t.hz}Hz${t.hzFromPanel ? ' (real panel)' : ' (asked for)'}`);
    L.push(`holds: ${t.profile.holds}`);
    if (t.defaulted) L.push('profile DEFAULTED to quality — a bare load names no objective');
    if (t.profile.guessed) {
      L.push('');
      L.push('!! THIS PROFILE IS A GUESS. "night thinking" was named but never defined.');
      L.push('   The objective used is one line in gr_plan.js. If it is the wrong reading,');
      L.push('   the numbers below are precise measurements of the wrong question.');
    }
    L.push('');
    L.push(`ran ${(ms / 1000 / 60).toFixed(1)} min · budget ${(GROW_BUDGET_MS / 60000).toFixed(0)} min`);
    L.push(`noise floor   ${_f(r.floor.ms)}ms   measured from 3 identical bursts, not declared`);
    L.push(`knobs         ${r.totalKnobs} ranged · ${r.visualCount} visual${r.guessedVisual ? ` (${r.guessedVisual} classed visual BY NAME, not declared — a guess)` : ''}`);
    L.push('');

    // → ai_grow.md#idle-verdict
    // Idle is the one profile whose BASELINE is the finding. Nothing is running,
    // so a missed beat here is not a knob to turn — it is work happening that
    // nobody asked for, and tuning around it would bury the real fault.
    if (t.profile.idleMode) {
      const held = r.baseline.dropped === 0;
      L.push(held
        ? `IDLE HELD ${t.hz}Hz with physics off — baked playback costs ${_f(r.baseline.avg)}ms a frame.`
        : `!! IDLE DID NOT HOLD ${t.hz}Hz. ${r.baseline.dropped} beats missed with physics OFF, input OFF`);
      if (!held) {
        L.push('   and nothing on the stage. SOMETHING IS RUNNING THAT SHOULD NOT BE.');
        L.push('   Back to the drawing board — no knob below is the cause of this, and');
        L.push('   the sweep results are a description of a broken floor.');
      }
      L.push('');
    }

    L.push('SETTING                        VALUE      WON');
    if (!r.accepted.length) L.push('  (nothing cleared the noise floor — see below)');
    for (const a of r.accepted) {
      L.push('  ' + _pad(a.key, 28) + _pad(a.better.at, 10) +
             _pad((a.dMs > 0 ? '' : '') + _f(a.dMs) + 'ms', 10) +
             (a.dBeats ? `${a.dBeats} beats` : '') + (a.guessed ? '  (visual: guessed)' : ''));
    }

    L.push('');
    L.push('RESULT                    BASELINE      FINAL');
    const row = (k, b, j, u = '') => L.push('  ' + _pad(k, 22) + _pad(_f(b) + u, 13) + _pad(_f(j) + u, 13));
    row('mean frame', r.baseline.avg, r.joint.avg, 'ms');
    row('p95 frame', r.baseline.p95, r.joint.p95, 'ms');
    row('dropped beats', r.baseline.dropped, r.joint.dropped);
    row('quality index', r.baseline.quality, r.joint.quality);
    row('beats/sec', r.baseline.beatsPerSec, r.joint.beatsPerSec);

    L.push('');
    // → ai_grow.md#drift
    // THE DISAGREEMENT IS THE FINDING. Individually-measured wins predict a
    // score; applying them together gives another. A large gap means the knobs
    // were removing the same work, and the single-knob table above is then a
    // list of overlapping claims rather than a list of savings.
    L.push(`predicted score ${r.predicted.toFixed(1)} · measured together ${r.jointScore.toFixed(1)} · drift ${drift >= 0 ? '+' : ''}${drift.toFixed(1)}`);
    if (Math.abs(drift) > Math.abs(r.predicted) * 0.2) {
      L.push('  THE KNOBS INTERACT. The per-knob wins above do not add up — several are');
      L.push('  removing the same work. Trust the FINAL column, not the sum of the table.');
    }

    if (r.unmeasured.length) {
      L.push('');
      L.push(`${r.unmeasured.length} knob(s) NEVER MEASURED — the clock ran out:`);
      L.push('  ' + r.unmeasured.slice(0, 12).join(', ') + (r.unmeasured.length > 12 ? ', …' : ''));
      L.push('  These are unknown, not neutral. Re-run with a longer budget to close them.');
    }

    const under = r.rejected.filter(x => /under the floor/.test(x.why));
    if (under.length) {
      L.push('');
      L.push(`${under.length} knob(s) moved less than the noise floor — no evidence either way.`);
    }

    L.push('');
    L.push('The engine is LEFT AT THIS SETTING and it is NOT saved.');
    L.push('  `hello knobs`    see what is set right now');
    L.push('  `hello restore`  put your own tuning back, then reload');
    if (r.baseline.thin || r.joint.thin) {
      L.push('');
      L.push('!! A LEG WAS THIN — too few frames to be honest. Treat this run as a hint.');
    }
    return L.join('\n');
  },
};
