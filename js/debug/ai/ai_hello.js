// → ai_hello.md#file
// @role: HELLO WORLD — the raw test. Archives your hand-tuning, resets the engine to code
// defaults, proves the reset took, drives the raw profile, finds the ceiling, sweeps every knob
// at it. The one command that answers "what is this device actually worth"

import { ManualOverrides } from '../../core/co_governor.js';
import { PrefsStore } from '../../core/co_prefs-store.js';
import { ScreenGov } from '../../core/co_governor.js';
import { _pad } from './ai_util.js';
import { HELLO_RAW } from './hello/he_raw.js';
import { HELLO_SWEEP } from './hello/he_sweep.js';

const PREFS_KEY = 'gg-user-prefs';
const ARCHIVE   = 'gg-user-prefs.before-hello';

export const hello = {

  ...HELLO_RAW,
  ...HELLO_SWEEP,

  // → ai_hello.md#manual-now
  // What is hand-set RIGHT NOW. Taken BEFORE anything is touched, because the moment we reset,
  // this list is unrecoverable and it is the entire diagnosis of why the app looks how it looks.
  _helloManualNow() {
    const out = [];
    for (const [k, o] of Object.entries(ManualOverrides)) {
      if (o && typeof o === 'object' && o.isManual === true) {
        out.push({ key: k, value: o.value, origin: o._origin || 'user' });
      }
    }
    return out.sort((a, b) => a.key.localeCompare(b.key));
  },

  // → ai_hello.md#archive
  // NOTHING IS DELETED, ONLY ARCHIVED. Months of hand-tuning live in one localStorage key and a
  // reset without a copy is destruction with no undo. The archive is written and READ BACK before
  // a single knob is released — if the copy did not land, the reset does not happen.
  _helloArchive() {
    let raw = null;
    try { raw = localStorage.getItem(PREFS_KEY); } catch (_) { return { ok: false, why: 'localStorage unreadable' }; }
    const payload = JSON.stringify({
      archivedAt: new Date().toISOString(),
      prefs: raw,
      manual: this._helloManualNow(),
    });
    try { localStorage.setItem(ARCHIVE, payload); } catch (e) { return { ok: false, why: e?.message || 'write failed' }; }
    let back = null;
    try { back = localStorage.getItem(ARCHIVE); } catch (_) {}
    if (back !== payload) return { ok: false, why: 'archive did not read back identical' };
    return { ok: true, bytes: payload.length, hadPrefs: raw !== null };
  },

  // → ai_hello.md#reset
  // resetAllVariables() flips memory only, and the prefs autosave is on an 800ms timer — leaving
  // the persisted key to be overwritten by that timer is a race, and a reset that half-takes is
  // worse than no reset because the run still prints a number.
  _helloReset() {
    try { ManualOverrides.resetAllVariables(); } catch (_) {}
    try { PrefsStore.clear(); } catch (_) {}
    return this._helloVerifyClean();
  },

  // → ai_hello.md#verify-clean
  // THE RESET MUST BE PROVEN, NOT ASSUMED. Any knob still manual after a full release is named.
  _helloVerifyClean() {
    const survivors = this._helloManualNow();
    let persisted = null;
    try { persisted = localStorage.getItem(PREFS_KEY); } catch (_) {}
    return { survivors, persisted, clean: survivors.length === 0 && !persisted };
  },

  // → ai_hello.md#restore
  cmd_hello_restore() {
    let raw = null;
    try { raw = localStorage.getItem(ARCHIVE); } catch (_) {}
    if (!raw) return this._say('no archive \u2014 nothing to restore', 'bad');
    let a = null;
    try { a = JSON.parse(raw); } catch (_) { return this._say('archive is corrupt \u2014 not restoring', 'bad'); }
    try {
      if (a.prefs === null) localStorage.removeItem(PREFS_KEY);
      else localStorage.setItem(PREFS_KEY, a.prefs);
    } catch (e) { return this._say('! ' + e.message, 'bad'); }
    this._report('HELLO \u00b7 RESTORED', [
      `archived     ${a.archivedAt}`,
      `knobs        ${(a.manual || []).length} manual entries returned to gg-user-prefs`,
      '',
      'RELOAD THE PAGE. Prefs are read at boot; the running engine still holds the reset state.',
    ].join('\n'));
  },

  async cmd_hello(a) {
    const sub = (a[0] || '').toLowerCase();
    if (sub === 'restore') return this.cmd_hello_restore();
    if (sub === 'knobs')   return this._helloKnobsOnly();
    if (this._busy) return this._say('a measurement is already running', 'bad');

    const Sim = this._primeDoor();
    if (!Sim) return this._say('no spawn/reset door on window.Sim \u2014 hello cannot drive the world', 'bad');

    // → ai_hello.md#freeze
    // Same reason as prime: the sweep is judged against a ceiling, and a ceiling
    // that moves mid-sweep makes the result about the detector. ru_01.
    try { ScreenGov.freeze?.(); } catch (_) {}

    this._busy = true;
    this._stopped = false;
    try {
      // ---- STAGE 1 ----------------------------------------------------------
      const before = this._helloManualNow();
      this._say(`\u25b6 HELLO WORLD \u2014 raw test, ${before.length} knobs currently hand-set`, 'good');

      const arc = this._helloArchive();
      if (!arc.ok) {
        return this._say(`refusing to reset: the archive failed (${arc.why}).\n  Your tuning would be destroyed with no undo. Nothing was changed.`, 'bad');
      }
      this._say(`  archived ${arc.bytes} bytes \u2192 ${ARCHIVE}  (hello restore brings it back)`);

      const v = this._helloReset();
      if (!v.clean) {
        this._report('HELLO \u00b7 RESET DID NOT TAKE', [
          `${v.survivors.length} knob(s) are still MANUAL after a full release:`,
          ...v.survivors.map(s => '  ' + _pad(s.key, 24) + _pad(s.value, 10) + s.origin),
          v.persisted ? `\ngg-user-prefs still present (${v.persisted.length} bytes)` : '',
          '',
          'STOPPING. A benchmark run on a half-reset engine reports a factory number for a',
          'hand-tuned machine, and nothing about the output would look wrong.',
        ].filter(Boolean).join('\n'));
        return;
      }
      this._say(`  reset verified \u2014 0 manual knobs, gg-user-prefs cleared`, 'good');

      // ---- STAGE 2 ----------------------------------------------------------
      const res = this._rawApply();
      const wrong = this._rawVerify();
      this._report('HELLO \u00b7 STAGE 2 \u00b7 RAW PROFILE', this._rawReport(res, wrong));
      if (wrong.length) return this._say('stopping \u2014 the raw profile did not take', 'bad');

      const panel = this._primePanel();
      this._say(`  panel ${panel}Hz \u00b7 no skipping \u00b7 no partial refresh \u00b7 full resolution`, 'good');

      // ---- STAGE 3a: the ceiling -------------------------------------------
      this._primeWant = panel;
      this._say('\u25b6 finding the ceiling at full raw\u2026');
      await this.cmd_prime([]);

      let last = null;
      try { last = JSON.parse(localStorage.getItem('gg-prime-result') || 'null'); } catch (_) {}
      const bodies = last && Number.isFinite(last.bodies) ? last.bodies : 0;

      if (!bodies) {
        this._report('HELLO \u00b7 DONE', [
          'THE CEILING IS ZERO. At full raw this device holds no load at its own refresh.',
          '',
          'That is a real answer and not a broken run. It means the sweep has no load to sweep',
          'AT \u2014 turning knobs on an empty stage files live wiring as dead. Stage 3 is skipped.',
          '',
          'The next question is the empty world itself: what does a stage with nothing in it',
          'cost, and how much of that is chrome rather than physics.',
          '',
          `hello restore   returns your ${before.length} hand-set knobs`,
        ].join('\n'));
        return;
      }

      // ---- STAGE 3b: the sweep ---------------------------------------------
      this._say(`\u25b6 sweeping every ranged knob at ${bodies} bodies\u2026 this is the long part`);
      const sw = await this._sweepAtLoad(Sim, bodies);
      this._report('HELLO \u00b7 STAGE 3 \u00b7 KNOB SWEEP AT THE CEILING', this._sweepReport(sw));

      this._report('HELLO \u00b7 DONE', [
        `panel        ${panel}Hz, raw, no skipping`,
        `ceiling      ${last.particles} particles (${bodies} bodies)`,
        `knobs        ${sw ? sw.live.length : 0} moved the frame, ${sw ? sw.dead.length : 0} did not`,
        '',
        `hello restore   returns your ${before.length} hand-set knobs`,
      ].join('\n'));

    } catch (e) {
      this._say('! ' + (e?.message || 'hello failed'), 'bad');
    } finally {
      try { ScreenGov.thaw?.(); } catch (_) {}
      this._busy = false;
      this._stopped = false;
    }
  },

  // → ai_hello.md#knobs-only
  // The diagnosis without the surgery. Run this FIRST — it is the list that explains why the app
  // looks the way it does, and it stops existing the moment hello resets.
  _helloKnobsOnly() {
    const m = this._helloManualNow();
    let bytes = 0;
    try { bytes = (localStorage.getItem(PREFS_KEY) || '').length; } catch (_) {}
    this._report(`HAND-SET KNOBS (${m.length})`, [
      ...(m.length ? m.map(s => '  ' + _pad(s.key, 26) + _pad(s.value, 12) + s.origin) : ['  (none \u2014 the engine is at code defaults)']),
      '',
      `gg-user-prefs   ${bytes} bytes in localStorage`,
      'This is what rides between browsers. It is why the same build looks different in two of them.',
    ].join('\n'));
  },
};
