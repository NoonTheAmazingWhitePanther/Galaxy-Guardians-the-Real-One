// → ai_ops.md#file
// @role: run control, recipes, warming and settling. A part of AiConsole, assembled by the barrel
import { ManualOverrides } from '../../core/co_governor.js';
import { state } from '../../core/co_state.js';
import { KnobList } from '../../ui/maps/ma_knob-list.js';
import { Plan } from '../de_ai-plan.js';
import { RECIPE, RECIPES } from '../maps/ma_ai-recipes.js';
// → ai_ops.md#ops
import { LS_GAP, _f, _n, _pad } from './ai_util.js';

export const ops = {
  cmd_stop() {
    if (!this._running) return this._say('nothing running', 'bad');
    this._stopped = true;
    this._say('stopping after the current command\u2026');
  },

  cmd_gap(a) {
    const ms = Math.max(0, Math.min(20000, _n(a[0], NaN)));
    if (!Number.isFinite(ms)) return this._say(`gap is ${this._gap}ms`);
    this._gap = ms | 0;
    try { localStorage.setItem(LS_GAP, String(this._gap)); } catch (_) {}
    try { this._paintGap(); } catch (_) {}
    this._say(`gap \u2192 ${this._gap}ms`, 'good');
  },

  cmd_recipes(a) {
    const one = a[0] && RECIPE[a[0].toLowerCase()];
    const show = one ? [one] : RECIPES;
    const body = show.map(r =>
      `${r.glyph} ${r.title}   [run ${r.id}]\n    ${r.blurb}\n` +
      r.script.map(l => '      \u203a ' + l).join('\n')
    ).join('\n\n');
    this._report(one ? `RECIPE ${one.id}` : `RECIPES (${RECIPES.length})`, body);
  },

  async cmd_run(a) {
    const r = RECIPE[(a[0] || '').toLowerCase()];
    if (!r) return this._say(`no such recipe: ${a[0] || '(none)'}. Type recipes.`, 'bad');
    if (this._busy) return this._say('a measurement is already running', 'bad');
    this._say(`${r.glyph} ${r.title} \u2014 ${r.script.length} lines`, 'good');
    // → ai_ops.md#cmd-run
    if (this._running) await this._iterate(r.script, true);
    else await this._runList(r.script);
    this._say(`\u2713 ${r.title} done`, 'good');
  },

  async cmd_sweep(a) {
    const filt = (a[0] || '').toLowerCase();
    if (this._busy) return this._say('a measurement is already running', 'bad');
    let cat = [];
    try { cat = (KnobList.list() || []).filter(k => !filt || String(k.key).toLowerCase().includes(filt)); } catch (_) {}
    if (!cat.length) return this._say('knob catalog empty \u2014 open the KNOBS tab once, then retry.', 'bad');
    if (cat.length > 40) return this._say(`${cat.length} knobs is too many for one sweep \u2014 narrow it: sweep <filter>`, 'bad');

    this._busy = true;
    const SAMPLE = 24, SETTLE = 6;
    const dead = [], live = [], skipped = [];
    try {
      this._say(`sweeping ${cat.length} knobs \u00d7 ${SAMPLE} frames \u00d7 2 legs\u2026 this takes a while`);
      for (const k of cat) {
        const key = k.key;
        const spec = k.spec || {};
        const lo = Number.isFinite(+spec.min) ? +spec.min : 0;
        const hi = Number.isFinite(+spec.max) ? +spec.max : 1;
        if (lo === hi) { skipped.push(`${key} (no range)`); continue; }
        const wasManual = ManualOverrides.isManual(key);
        // .base(), NOT .get() — see ai_stats.md#base-restore for why this
        // matters: a live gain over this knob's group would otherwise get
        // baked permanently into the restored value.
        const wasValue  = ManualOverrides.base(key, null);
        try {
          ManualOverrides.setMachine(key, lo);
          await this._sample(SETTLE, 1500);
          const A = this._stats((await this._sample(SAMPLE, 3000)).dt);
          ManualOverrides.setMachine(key, hi);
          await this._sample(SETTLE, 1500);
          const B = this._stats((await this._sample(SAMPLE, 3000)).dt);
          const d = B.avg - A.avg;
          const row = `${_pad(key, 24)} ${_pad(lo, 8)}\u2192${_pad(hi, 8)} ${d >= 0 ? '+' : ''}${_f(d)}ms`;
          // → ai_ops.md#cmd-sweep
          if (Math.abs(d) < 0.4) dead.push(row); else live.push(row);
        } catch (e) {
          skipped.push(`${key} (${e?.message || 'error'})`);
        } finally {
          try {
            if (wasManual) ManualOverrides.setMachine(key, wasValue);
            else ManualOverrides.reset(key);
          } catch (_) {}
        }
      }
      const body = [
        `MOVED THE FRAME (${live.length})`,
        ...(live.length ? live.map(r => '  ' + r) : ['  (none)']),
        '',
        `NO MEASURABLE EFFECT (${dead.length}) \u2014 dead wiring, unreachable in this mode, or genuinely free`,
        ...(dead.length ? dead.map(r => '  ' + r) : ['  (none)']),
        ...(skipped.length ? ['', `SKIPPED (${skipped.length})`, ...skipped.map(r => '  ' + r)] : []),
        '',
        `bodies ${state?.bodies?.length ?? '?'} \u00b7 ${SAMPLE}f per leg \u00b7 noise floor 0.40ms`,
      ].join('\n');
      this._report(`KNOB CHECKUP${filt ? ' "' + filt + '"' : ''}`, body);
    } finally { this._busy = false; }
  },

  async _runList(lines) {
    if (this._running) return;               // → ai_ops.md#runlist
    this._running = true;
    this._stopped = false;
    try { await this._iterate(lines, lines.length > 1); }
    finally {
      this._running = false;
      this._stopped = false;
      if (this._queueLabel) this._queueLabel.textContent = '';
    }
  },

  async _iterate(lines, many) {
    // → ai_ops.md#iterate
    if (many || !this._header) this._header = this._headerNow();
    if (many) this._ranList = true;
    if (many) this._say(`\u25b6 TODO LIST \u2014 ${lines.length} commands, ${this._gap}ms gap`, 'good');
    if (many) Plan.begin(lines, {
      bodies: () => state?.bodies?.length ?? 0,
      grid:   () => this._gridState(),
      floor: () => {
        const FLOOR_TTL = 90000;
        if (typeof this._lastFloor !== 'number') return null;
        if (!this._lastFloorAt || performance.now() - this._lastFloorAt > FLOOR_TTL) return null;
        return this._lastFloor;
      },
      aborted: () => this._lastAborted,
    });
    for (let i = 0; i < lines.length; i++) {
      if (this._stopped) { this._say('\u25a0 stopped by user', 'bad'); return; }
      if (many && this._queueLabel) this._queueLabel.textContent = `${i + 1}/${lines.length}`;
      if (many) {
        const g = Plan.gate(i);
        if (!g.run) {
          Plan.skip(i, g.reason, g.blame, g.fact);
          this._say('\u2298 ' + lines[i], 'you');
          this._say('  ' + g.reason, 'bad');
          continue;
        }
      }
      this._say('\u203a ' + lines[i], 'you');
      try {
        const out = this.run(lines[i]);
        if (out && typeof out.then === 'function') await out;
        if (many) Plan.settle(i);
        this._lastAborted = null;
      } catch (err) {
        this._say('! ' + (err?.message || err), 'bad');
        if (many) Plan.threw(i, err?.message || String(err));
      }
      if (many && i < lines.length - 1 && this._gap > 0) {
        await new Promise(r => setTimeout(r, this._gap));
      }
    }
    const endsWithReport = /^report\b/i.test(lines[lines.length - 1] || '');
    if (many && !this._stopped && !endsWithReport) {
      this._report('PLAN', Plan.report());
      this._say('\u2713 list complete \u2014 EXPORT or COPY the whole run', 'good');
      this._armAfterPlan?.();
    }
  },

  async cmd_warm(a) {
    const G = (typeof window !== 'undefined') && window._GravityField;
    if (!G) return this._say('no _GravityField handle \u2014 cannot verify warmup', 'bad');
    const g0 = this._gridState();
    // → ai_ops.md#cmd-warm
    if (g0.ok) {
      this._say('\u2713 grid already WARM \u2014 safe to measure', 'good');
      return this._warmAtlas();
    }
    if (!g0.canWarm) {
      this._say(
        `\u2716 not warming \u2014 ${g0.label}\n` +
        (g0.mode === 'SMALL'
          ? `   spawn to \u2265${g0.min} bodies, or lower the floor: knob gravGridMinBodies ${Math.max(2, g0.n)}`
          : g0.mode === 'EMPTY' ? '   spawn bodies first, then warm.'
          : '   turn the grid on first: knob gravGridOn 1'),
        'bad');
      return this._warmAtlas();
    }
    const maxFrames = Math.max(20, Math.min(1200, _n(a[0], 240) | 0));
    const HARD_SEC = 90;
    const t0 = performance.now();
    let frames = 0, said = 0;
    while (!G.active && frames < maxFrames && performance.now() - t0 < HARD_SEC * 1000) {
      await new Promise(r => requestAnimationFrame(r));
      frames++;
      const g = this._gridState();
      if (!g.ok && !g.canWarm) return this._say(`\u2716 stopped after ${frames} frames \u2014 ${g.label}`, 'bad');
      if (frames - said >= 120) { said = frames; this._say(`  warming\u2026 ${frames} frames`); }
    }
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    this._say(G.active
      ? `\u2713 grid WARM after ${frames} frames / ${secs}s \u2014 safe to measure`
      : `\u2717 still WARMUP after ${frames} frames / ${secs}s \u2014 measurements will show LEGACY all-pairs. Try: warm ${maxFrames * 2}`,
      G.active ? 'good' : 'bad');

    await this._warmAtlas();
  },

  async _warmAtlas(maxFrames = 300) {
    const a0 = this._atlasState();
    if (!a0.known) return this._say(`  ${a0.label}`);
    if (a0.ok) return this._say(`\u2713 ${a0.label}`, 'good');

    const t0 = performance.now();
    let f = 0;
    while (f < maxFrames) {
      await new Promise((r) => requestAnimationFrame(r));
      f++;
      if (this._atlasState().ok) break;
    }
    const a = this._atlasState();
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    this._say(a.ok
      ? `\u2713 ${a.label} \u2014 waited ${f} frames / ${secs}s`
      : `\u26a0 ${a.label} \u2014 gave up after ${f} frames / ${secs}s. Render numbers this run include a bake; physics is unaffected.`,
      a.ok ? 'good' : 'warn');
  },

  async _stabilize(rounds = 3) {
    for (let i = 0; i < rounds; i++) {
      // → ai_ops.md#stabilize
      for (let f = 0; f < 3; f++) await new Promise(r => requestAnimationFrame(r));
      const g = this._gridState();
      if (g.ok) return true;
      if (!g.canWarm) return false;
      if (!(await this._regrid())) return false;
    }
    return this._gridState().ok;
  },

  async _regrid(maxFrames = 900) {
    let f = 0, said = 0;
    while (f < maxFrames) {
      const g = this._gridState();
      if (g.ok) return true;
      if (!g.canWarm) return false;           // → ai_ops.md#regrid
      await new Promise(r => requestAnimationFrame(r));
      f++;
      if (f - said >= 60) { said = f; this._say(`  re-warming\u2026 ${f} frames`); }
    }
    return false;
  },

  async cmd_rest(a) {
    const sec = Math.max(5, Math.min(900, _n(a[0], 90) | 0));
    if (this._busy) return this._say('a measurement is already running', 'bad');
    this._busy = true;
    const before = (typeof this._lastFloor === 'number') ? this._lastFloor : null;
    // → ai_ops.md#cmd-rest
    // .base(), NOT .get() — see ai_stats.md#base-restore. Found in the same
    // sweep that caught ab/sweep/curve; this is the fifth site, missed on the
    // first pass because a text search for "wasValue" doesn't find a variable
    // named "keep".
    const keep = ['physicsTimeScale', 'renderFrameSkip'].map(k => ({
      k, manual: ManualOverrides.isManual(k), v: ManualOverrides.base(k, null),
    }));
    try {
      this._say(`resting ${sec}s \u2014 engine idled to let the device cool\u2026`);
      try {
        ManualOverrides.setMachine('physicsTimeScale', 0);
        ManualOverrides.setMachine('renderFrameSkip', 59);
      } catch (_) {}
      await new Promise(r => setTimeout(r, sec * 1000));
    } finally {
      for (const o of keep) {
        try { o.manual ? ManualOverrides.setMachine(o.k, o.v) : ManualOverrides.reset(o.k); } catch (_) {}
      }
      this._busy = false;
    }
    const f = await (async () => { this._busy = true; try { return await this._floorCheck(3, 30); } finally { this._busy = false; } })();
    this._lastFloor = f.sd; this._lastFloorAt = performance.now();
    this._say(`floor \u00b1${_f(f.sd)}ms${before != null ? ` (was \u00b1${_f(before)}ms)` : ''} \u2014 ` +
      (f.sd <= 1.0 ? 'COLD, fit for fine work' : f.sd <= 2.5 ? 'WARM' : 'still HOT \u2014 rest longer'),
      f.sd <= 2.5 ? 'good' : 'bad');
  },
};
