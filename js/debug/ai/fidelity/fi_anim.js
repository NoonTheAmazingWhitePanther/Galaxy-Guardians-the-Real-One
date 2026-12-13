// → fi_anim.md#file
// @role: the animation queue self-test (O.6b) for cmd_fidelity anim
import { AnimOps } from '../../../core/co_anim-ops.js';
import { MsProbe } from '../../../core/co_ms-probe.js';
import { SunAtlas } from '../../../rendering/re_sun-atlas.js';
import { _f, _pad } from '../ai_util.js';

export const ANIM = {
  // → fi_anim.md#anim
  _animTest() {
    const R = [];
    let pass = 0, fail = 0, unk = 0;
    const T = (name, verdict, note) => {
      R.push(_pad(verdict, 9) + _pad(name, 34) + (note || ''));
      if (verdict === 'PASS') pass++; else if (verdict === 'FAIL') fail++; else unk++;
    };

    // → fi_anim.md#animtest
    const A = (typeof window !== 'undefined' && window._AnimOps) || AnimOps;
    T('read door window._AnimOps', A ? 'PASS' : 'FAIL', A ? 'reachable' : 'not exposed');
    if (!A) return this._report('ANIM SELF-TEST', R.join('\n'));

    let st = null;
    try { st = MsProbe.stats('anim.tick'); } catch (e) {}
    const animCalls = st?.calls | 0;
    if (!animCalls) {
      T('anim.tick is bracketed', 'UNKNOWN',
        'MsProbe has NO SAMPLES for anim.tick \u2014 0 calls. Either no probe ran ' +
        'yet, or msProbeOn is 0. Run `probe 180`, then re-run.');
    } else {
      T('anim.tick is bracketed', 'PASS', `${_f(st.avg, 4)}ms avg over ${animCalls} calls`);
    }

    const c = A.census;
    if (!c.total) T('queue is populated', 'UNKNOWN',
      'no entries \u2014 the sun atlas has not baked yet; probe a few frames and re-run');
    else T('queue is populated', 'PASS', `${c.total} entries`);

    if (c.ticks && c.total) {
      const want = c.ticks * c.total;
      const ratio = want ? c.advances / want : 0;
      T('advances track ticks', ratio > 0.9 ? 'PASS' : 'FAIL',
        `${c.advances} of ${want} expected (${(ratio * 100).toFixed(1)}%)` +
        (ratio > 0.9 ? '' : ' \u2014 the tick is not running every frame'));
    }
    if (!c.ticks) T('queue is advancing', 'UNKNOWN', 'tick has never run');
    else if (c.total && !c.advances) T('queue is advancing', 'FAIL',
      `${c.ticks} ticks, ${c.total} entries, 0 advances`);
    else T('queue is advancing', 'PASS', `${c.advances} advances over ${c.ticks} ticks`);

    let threw = false;
    try { A.register('__probe__', { frames: 4, step: () => 1 }); }
    catch (e) { threw = true; }
    A.unregister('__probe__');
    T('O.6d guarantee is enforced', threw ? 'PASS' : 'FAIL',
      threw ? 'register() throws on a function'
            : 'register() ACCEPTED A FUNCTION \u2014 the queue can now compute');

    if (!c.total) T('cold / warm census', 'UNKNOWN', 'nothing registered');
    else T('cold / warm census', c.cold === 0 ? 'PASS' : 'UNKNOWN',
      `${c.warm} WARM / ${c.cold} COLD \u2014 ${c.warmPct}% playing back` +
      (c.cold ? '  (COLD = still computing live)' : ''));

    const a = SunAtlas.debugInfo;
    const fams = Object.entries(a.families || {}).map(([k, v]) => `${k} ${v}`).join(' \u00b7 ');
    if (a.state === 'baked') T('sun atlas', 'PASS', `${a.kb}KB of ${a.budgetKB}KB \u00b7 ${fams}`);
    else if (a.state.startsWith('FAILED')) T('sun atlas', 'FAIL', a.state);
    else T('sun atlas', 'UNKNOWN', `${a.state} \u2014 draw a frame with sunAtlas 1 and re-run`);

    if (a.state !== 'baked') T('atlas is inside its budget', 'UNKNOWN', 'not baked');
    else T('atlas is inside its budget', a.kb <= a.budgetKB * 1.15 ? 'PASS' : 'FAIL',
      `${a.kb}KB vs ${a.budgetKB}KB budget`);

    const sk = Object.entries(a.skipped || {});
    if (!sk.length) T('sparse-blit cap', 'PASS', 'every family fits the dest-px cap');
    else T('sparse-blit cap', 'PASS',
      'LIVE by design: ' + sk.map(([k, v]) => `${k} (${v})`).join(', '));

    if (a.thrash > 0) T('no key disagreement', 'FAIL',
      `thrash counter at ${a.thrash} \u2014 two callers disagree about the atlas key (\u00a743)`);
    else T('no key disagreement', 'PASS', 'one door, one key');

    const tent = A.entries.find(e => e.key === 'sun.tentacles');
    if (!tent) T('tentacle loop is recorded', 'UNKNOWN', 'family not registered yet');
    else {
      // A DIFFERENT QUESTION IN A DIFFERENT UNIT: the atlas computes a step
      // from frames; this asks how many SECONDS one loop actually lasts, and
      // whether that is the authored duration at any rate (P.6).
      const hz   = a.effectiveHz || 60;
      const secs = (tent.frames / Math.max(1e-9, tent.step)) / hz;
      const want = (a.loopTicks || 96) / 60;
      const ok = Math.abs(secs - want) < 0.02 && (a.population | 0) > 0;
      T('tentacle loop lasts its authored seconds', ok ? 'PASS' : 'FAIL',
        `${tent.frames}f at ${hz}Hz \u00b7 step ${tent.step} \u2192 ${secs.toFixed(3)}s ` +
        `(want ${want.toFixed(3)}s) \u00b7 population ${a.population}`);
    }

    const rb = a.rebakes | 0;
    if (a.state !== 'baked') T('atlas is not thrashing', 'UNKNOWN', 'not baked');
    else if (c.ticks > 120 && rb > 8) T('atlas is not thrashing', 'FAIL',
      `${rb} rebakes over ${c.ticks} ticks \u2014 two call sites disagree on the key`);
    else T('atlas is not thrashing', 'PASS', `${rb} rebake(s) over ${c.ticks} ticks`);

    const head = `PASS ${pass}   FAIL ${fail}   UNKNOWN ${unk}`;
    const verdict = fail > 0
      ? 'THE ANIMATION QUEUE IS BROKEN. Nothing measured through it counts.'
      : unk > 0
        ? 'NOT PROVEN. Read the notes \u2014 most UNKNOWNs here clear after one probe.'
        : 'THE QUEUE WORKS AND THE SUN IS PLAYING BACK, NOT COMPUTING.';

    this._report('ANIM QUEUE SELF-TEST',
      head + '\n' + '-'.repeat(72) + '\n' + R.join('\n') + '\n' + '-'.repeat(72) + '\n' + verdict);
  },
};

export default ANIM;
