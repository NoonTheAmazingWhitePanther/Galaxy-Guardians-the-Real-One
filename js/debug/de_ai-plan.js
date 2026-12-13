// → de_ai-plan.md#file
// @role: THE PLAN RUNNER — decides BEFORE each step whether the world can make that step mean anything. A skipped step does not corrupt a run; a step that runs anyway does

const SYM = { ok: '\u2713', fail: '\u2717', skip: '\u2298', warn: '\u26a0' };

// → de_ai-plan.md#spec
const SPEC = {
  reset:   { kind: 'STATE',  needs: [],  gives: [], revokes: ['bodies', 'gravity'] },
  spawn:   { kind: 'STATE',  needs: [],                          gives: ['bodies'] },
  warm:    { kind: 'STATE',  needs: ['bodies'],                  gives: ['gravity'] },
  rest:    { kind: 'STATE',  needs: [],  gives: ['precision'], diagnostic: true },
  knob:    { kind: 'STATE',  needs: [],                          gives: [] },
  floor:   { kind: 'NUMBER', needs: ['bodies'],  gives: ['precision'], diagnostic: true },
  probe:   { kind: 'NUMBER', needs: ['bodies', 'gravity'],       gives: [] },
  curve:   { kind: 'NUMBER', needs: ['bodies', 'gravity'],       gives: [] },
  ab:      { kind: 'NUMBER', needs: ['bodies', 'gravity'],       gives: [] },
  sweep:   { kind: 'NUMBER', needs: ['bodies', 'gravity'],       gives: [] },
  smooth:  { kind: 'NUMBER', needs: ['bodies'],                  gives: [] },
  ledger:  { kind: 'NUMBER', needs: ['bodies'],                  gives: [] },
  coverage:{ kind: 'NUMBER', needs: ['bodies'],                  gives: [] },
  tree:    { kind: 'NUMBER', needs: [],                          gives: [] },
  intent:  { kind: 'FREE',   needs: [],                          gives: [] },
  avg:     { kind: 'NUMBER', needs: ['bodies', 'gravity'],       gives: [] },
  // → de_ai-plan.md#rates
  // NEEDS NOTHING. An empty stage is a legitimate subject for it — the question
  // is what the panel delivers, and bodies would only add noise to that.
  // It is STATE, not NUMBER, because it drives screenTargetFps for the length of
  // the run. Anything measured after it in a list is measured on a knob this
  // touched, even though it restores: the panel needs time to settle back.
  rates:   { kind: 'STATE',  needs: [],                          gives: [] },
};

const FACT_LABEL = {
  bodies:    'BODIES (a population to measure)',
  gravity:   'GRAVITY-STABLE (grid live, or legitimately asleep \u2014 not mid-rebuild)',
  precision: 'PRECISION (device able to resolve what was asked)',
};

export const Plan = {
  active: false,
  steps: [],
  facts: null,
  degradedAt: null,
  recoveredAt: null,
  _ctx: null,

  // → de_ai-plan.md#plan
  begin(lines, ctx) {
    this._ctx = ctx || {};
    this.active = true;
    this.degradedAt = null;
    this.recoveredAt = null;
    this.assumptions = [];
    this.facts = new Map([
      ['bodies',    { ok: false, by: null, why: 'never established' }],
      ['gravity',   { ok: false, by: null, why: 'never established' }],
      ['precision', { ok: true,  by: null, why: '' }],    // → de_ai-plan.md#begin
    ]);
    this.steps = lines.map((line, i) => {
      const verb = String(line).trim().split(/\s+/)[0].toLowerCase();
      const spec = SPEC[verb] || { kind: 'FREE', needs: [], gives: [] };
      return {
        n: i + 1, line, verb,
        kind: spec.kind, needs: spec.needs.slice(), gives: spec.gives.slice(),
        revokes: (spec.revokes || []).slice(), diagnostic: !!spec.diagnostic,
        status: 'PENDING', why: '', env: '', retries: 0,
      };
    });
  },

  assume(facts, why) {
    if (!this.active) return false;
    const list = Array.isArray(facts) ? facts : [facts];
    for (const f of list) {
      if (!this.facts.has(f)) continue;
      this.facts.set(f, { ok: true, by: null, why: why || 'assumed', assumed: true });
      this.assumptions.push({ fact: f, why: why || 'assumed' });
    }
    return true;
  },

  gate(i) {
    const s = this.steps[i];
    if (!s) return { run: true };
    if (s.kind === 'FREE') return { run: true };

    for (const f of s.needs) {
      const fact = this.facts.get(f);
      if (fact && !fact.ok) {
        // → de_ai-plan.md#gate
        const src = fact.by
          ? `step ${fact.by.n} (${fact.by.verb})`
          : 'nothing in this list';
        return {
          run: false,
          reason: fact.by
            ? `needs ${f.toUpperCase()} \u2014 ${src} ${fact.intended ? 'cleared it' : 'did not establish it'}`
            : `needs ${f.toUpperCase()} \u2014 ${src} established it`,
          blame: fact.by ? fact.by.n : null,
          fact: f,
        };
      }
    }
    return { run: true };
  },

  settle(i) {
    const s = this.steps[i];
    if (!s) return;
    const w = this._world();
    s.env = `${w.bodies}b \u00b7 ${w.grid}${w.floor != null ? ' \u00b7 \u00b1' + w.floor.toFixed(2) + 'ms' : ''}`;

    if (s.kind === 'FREE') { s.status = 'OK'; return; }

    // → de_ai-plan.md#settle
    for (const f of s.revokes) {
      this.facts.set(f, { ok: false, by: { n: s.n, verb: s.verb }, why: `${s.verb} cleared it (as intended)`, intended: true });
    }

    const failures = [];
    for (const f of s.gives) {
      const verdict = this._check(f, w);
      if (verdict.ok) {
        this.facts.set(f, { ok: true, by: { n: s.n, verb: s.verb }, why: '' });
      } else {
        failures.push(verdict.why);
        this.facts.set(f, { ok: false, by: { n: s.n, verb: s.verb }, why: verdict.why });
      }
    }

    let ab = null;
    try { ab = this._ctx.aborted ? this._ctx.aborted() : null; } catch (_) {}
    if (ab) { s.status = 'ABORTED'; s.why = ab; return; }

    if (failures.length) {
      s.status = s.diagnostic ? 'WARN' : 'FAILED';
      s.why = failures.join('; ');
      if (s.gives.includes('precision')) this.degradedAt = this.degradedAt ?? s.n;
    } else {
      s.status = 'OK';
      if (s.gives.includes('precision') && this.degradedAt != null) this.recoveredAt = s.n;
    }
  },

  skip(i, reason, blame, fact) {
    const s = this.steps[i];
    if (!s) return;
    s.status = 'SKIPPED';
    s.why = reason;
    s.blame = blame;
    s.fact = fact;
  },

  threw(i, msg) {
    const s = this.steps[i];
    if (!s) return;
    s.status = 'FAILED';
    s.why = 'threw: ' + msg;
    for (const f of s.gives) {
      this.facts.set(f, { ok: false, by: { n: s.n, verb: s.verb }, why: s.why });
    }
  },

  _world() {
    const c = this._ctx || {};
    let bodies = 0, grid = '?', floor = null;
    try { bodies = c.bodies ? c.bodies() : 0; } catch (_) {}
    try { grid = c.grid ? c.grid().mode : '?'; } catch (_) {}
    try { floor = c.floor ? c.floor() : null; } catch (_) {}
    return { bodies, grid, floor };
  },

  _check(fact, w) {
    if (fact === 'bodies') {
      return w.bodies > 0
        ? { ok: true }
        : { ok: false, why: 'no bodies in the world after this step' };
    }
    if (fact === 'gravity') {
      // → de_ai-plan.md#check
      if (w.grid === 'WARMUP') {
        return { ok: false, why: 'grid still WARMUP \u2014 gravity is on legacy all-pairs, an ~8x swing nothing downstream would report' };
      }
      return { ok: true };
    }
    if (fact === 'precision') {
      if (w.floor == null) return { ok: true };
      const HOT = 2.5;
      return w.floor <= HOT
        ? { ok: true }
        : { ok: false, why: `floor \u00b1${w.floor.toFixed(2)}ms \u2014 device too hot to resolve fine work (rested reaches \u00b10.7ms)` };
    }
    return { ok: true };
  },

  report() {
    if (!this.steps.length) return 'no plan has run in this session';
    const mark = { OK: SYM.ok, FAILED: SYM.fail, SKIPPED: SYM.skip, WARN: SYM.warn, ABORTED: '\u2716', PENDING: '\u00b7' };
    const w = Math.min(34, Math.max(...this.steps.map(s => s.line.length)));
    const rows = this.steps.map(s => {
      const head = `${String(s.n).padStart(2)} ${mark[s.status] || '?'} ${s.line.slice(0, w).padEnd(w)}`;
      if (s.status === 'OK')      return `${head}  ${s.env}`;
      if (s.status === 'WARN')    return `${head}  reported: ${s.why}`;
      if (s.status === 'ABORTED') return `${head}  no reading \u2014 ${s.why}`;
      if (s.status === 'SKIPPED') return `${head}  ${s.why}`;
      if (s.status === 'FAILED')  return `${head}  ${s.why}`;
      return `${head}  (never reached)`;
    });

    const n = t => this.steps.filter(s => s.status === t).length;
    const out = [...rows, ''];
    out.push(`answered ${n('OK')} \u00b7 aborted ${n('ABORTED')} \u00b7 skipped ${n('SKIPPED')} \u00b7 failed ${n('FAILED')} \u00b7 warned ${n('WARN')}`);

    // → de_ai-plan.md#report
    for (const s of this.steps) {
      if (s.status !== 'FAILED') continue;
      const victims = this.steps.filter(v => v.status === 'SKIPPED' && v.blame === s.n);
      out.push(`cause    step ${s.n} (${s.verb}): ${s.why}`);
      if (victims.length) {
        const f = victims[0].fact;
        out.push(`         \u2192 blocked ${victims.length} step${victims.length > 1 ? 's' : ''} (${victims.map(v => v.n).join(', ')}) ` +
                 `that needed ${FACT_LABEL[f] || f}`);
      }
    }

    if (this.degradedAt != null && this.recoveredAt != null) {
      out.push(`${SYM.warn} trust  the floor moved during this run (worst at step ${this.degradedAt}, recovered by step ${this.recoveredAt}). ` +
               `Each row carries the floor it was measured at \u2014 compare rows only within the same band.`);
    } else if (this.degradedAt != null) {
      out.push(`${SYM.warn} trust  readings from step ${this.degradedAt} onward were taken on a degraded device \u2014 ` +
               `they are COARSE, not wrong. Earlier rows are unaffected; do not compare across the boundary.`);
    } else if (n('OK')) {
      out.push('trust    no precision boundary crossed \u2014 all answered rows are mutually comparable');
    }

    if (this.assumptions && this.assumptions.length) {
      out.push('');
      out.push(`${SYM.warn} ASSUMED  ${this.assumptions.length} fact(s) were declared, not measured:`);
      for (const a of this.assumptions) {
        out.push(`         \u00b7 ${FACT_LABEL[a.fact] || a.fact} \u2014 ${a.why}`);
      }
      out.push('         Rows that depended on these are only as true as the declaration.');
    }
    return out.join('\n');
  },
};

export default Plan;
