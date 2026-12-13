// → ai_fidelity.md#file
// @role: THE FIDELITY METER, and the test that proves it is telling the truth. To let a user choose their physics you must first SHOW them what they have — the sun's gravity has been read from an interpolated map for ~92% of particles for weeks

import { PhysicsCounter } from '../de_physics-counter.js';
// → ai_fidelity.md#expect-keys
import { ANIM } from './fidelity/fi_anim.js';
import { ManualOverrides } from '../../core/co_governor.js';
import { state } from '../../core/co_state.js';
import { _f, _pad } from './ai_util.js';

const EXPECT_KEYS = [
  'particlesIntegrated',
  'springsSolved', 'springsDue',
  'collisionsResolved', 'looseTicked',
  'gravSunMap', 'gravSunExact',
  'gravGrid', 'gravGhostFar', 'gravLegacy',
  'gravNearChecks', 'gravFarNearChecks', 'gravLegacyChecks',
  'collisionPairsTested', 'collisionPairsNear', 'collisionsTested',
  'collisionsTunnelRisk',
];

// → ai_fidelity.md#gone-keys
const GONE_KEYS = ['gravityChecks', 'gravityGridSamples'];

const _pct = (n, d) => (d > 0 ? (100 * n / d) : NaN);
const _pc = v => (Number.isFinite(v) ? v.toFixed(2).padStart(6) + '%' : ' UNKNOWN');

export const fidelity = {

  ...ANIM,

  // → ai_fidelity.md#fidelity
  cmd_fidelity(a) {
    const sub = (a[0] || '').toLowerCase();
    if (sub === 'test') return this._fidTest();
    if (sub === 'raw')  return this._fidRaw();
    if (sub === 'anim') return this._animTest();
    return this._fidRegister();
  },

  _fidRegister() {
    const S = PhysicsCounter?.stats;
    if (!S) return this._say('no PhysicsCounter — open the debug master or place a stat widget', 'bad');

    const on = PhysicsCounter.active?.() ?? false;
    const bodies = state?.bodies?.length ?? 0;
    const L = [];

    L.push(`counters ${on ? 'LIVE' : 'GATED OFF — every row below is UNKNOWN'}   bodies ${bodies}`);
    L.push('');
    L.push(_pad('CHANNEL', 22) + _pad('STATE', 15) + _pad('EXACT', 9) + 'DENOMINATOR');
    L.push('-'.repeat(72));

    // → ai_fidelity.md#fidregister
    const sunAll = S.gravSunMap + S.gravSunExact;
    L.push(this._fidRow('sun gravity', on && sunAll > 0,
      S.gravSunMap > 0 ? 'APPROXIMATED' : 'REAL',
      _pct(S.gravSunExact, sunAll),
      `${S.gravSunExact} exact / ${sunAll} evals`));

    const roadAll = S.gravGrid + S.gravGhostFar + S.gravLegacy;
    const cacheFar = ManualOverrides.get('cacheFarCluster', 1) >= 0.5;
    let roadState = 'UNKNOWN';
    if (roadAll > 0) {
      if (S.gravLegacy === roadAll) roadState = 'REAL';
      else if (S.gravGhostFar > S.gravGrid) roadState = cacheFar ? 'APPROXIMATED' : 'CACHED';
      else roadState = 'APPROXIMATED';
    }
    L.push(this._fidRow('planet field', on && roadAll > 0, roadState,
      _pct(S.gravLegacy, roadAll),
      `grid ${S.gravGrid} / farCOM ${S.gravGhostFar} / legacy ${S.gravLegacy}`));

    const exactChecks = S.gravNearChecks + S.gravFarNearChecks + S.gravLegacyChecks;
    const allPairs = bodies > 1 ? S.particlesIntegrated * (bodies - 1) : 0;
    L.push(this._fidRow('  exact body evals', on && allPairs > 0, 'COVERAGE',
      _pct(exactChecks, allPairs),
      `${exactChecks} of ${allPairs} all-pairs`));
    L.push(_pad('    near ring', 22) + _pad('', 15) + _pad('', 9) + `${S.gravNearChecks}`);
    L.push(_pad('    far-COM near', 22) + _pad('', 15) + _pad('', 9) + `${S.gravFarNearChecks}`);
    L.push(_pad('    legacy walk', 22) + _pad('', 15) + _pad('', 9) + `${S.gravLegacyChecks}`);

    const fastLen = ManualOverrides.get('springFastLen', 0) >= 0.5;
    L.push(this._fidRow('springs', on && S.springsDue > 0,
      fastLen ? 'APPROXIMATED' : 'REAL',
      _pct(S.springsSolved, S.springsDue),
      `${S.springsSolved} solved / ${S.springsDue} due` + (fastLen ? '  [fast-length ON]' : '')));

    L.push(this._fidRow('collisions', on && S.collisionPairsTested > 0,
      S.collisionsTunnelRisk > 0 ? 'REAL · AT RISK' : 'REAL',
      _pct(S.collisionPairsNear, S.collisionPairsTested),
      `${S.collisionPairsNear} near / ${S.collisionPairsTested} body pairs`));
    L.push(_pad('  particle tests', 22) + _pad('', 15) + _pad('', 9) +
      `${S.collisionsTested} tested \u2192 ${S.collisionsResolved} resolved`);
    L.push(_pad('  tunnel risk', 22) +
      _pad(S.collisionsTunnelRisk > 0 ? 'WARN' : (on ? 'clear' : 'UNKNOWN'), 15) +
      _pad('', 9) + `${S.collisionsTunnelRisk} pair(s) could have crossed unseen`);

    L.push(this._fidRow('integration', on && S.particlesIntegrated > 0, 'REAL', 100,
      `${S.particlesIntegrated} particle-substeps`));

    L.push('');
    L.push('NO COUNTER \u2014 reports UNKNOWN by law, not by omission:');
    L.push('   heat / burn transfer        no counter');
    L.push('   loose-vs-planet collisions  looseTicked only, no denominator');
    L.push('   FutureCache replay share    no live/ghost tick split');
    L.push('   ACCURACY, every channel     needs a reference solver (W.7)');
    L.push('');
    L.push('COVERAGE IS NOT ACCURACY. Every percentage above is what fraction');
    L.push('of the work took the exact road \u2014 not how wrong the cheap road was.');

    this._report(`FIDELITY REGISTER \u2014 ${bodies} bodies`, L.join('\n'));
  },

  _fidRow(name, known, stateStr, pct, denom) {
    return _pad(name, 22) + _pad(known ? stateStr : 'UNKNOWN', 15) +
           _pad(known ? _pc(pct) : ' \u2014', 9) + (known ? denom : 'no reading');
  },

  _fidRaw() {
    const S = PhysicsCounter?.stats;
    if (!S) return this._say('no PhysicsCounter', 'bad');
    const body = Object.keys(S).map(k =>
      _pad(k, 24) + String(S[k]).padStart(12) + '   ' + (PhysicsCounter._labels?.[k] || '(no label)')
    ).join('\n');
    this._report('COUNTERS \u2014 RAW', body);
  },

  _fidTest() {
    const R = [];
    let pass = 0, fail = 0, unk = 0;
    const T = (name, verdict, note) => {
      R.push(_pad(verdict, 9) + _pad(name, 34) + (note || ''));
      if (verdict === 'PASS') pass++; else if (verdict === 'FAIL') fail++; else unk++;
    };

    // → ai_fidelity.md#fidtest
    const PC = (typeof window !== 'undefined' && window._PhysicsCounter) || PhysicsCounter;
    if (!PC) { T('read door window._PhysicsCounter', 'FAIL', 'not exposed'); }
    else T('read door window._PhysicsCounter', 'PASS', 'reachable');
    const S = PC?.stats || {};

    const ghosts = GONE_KEYS.filter(k => k in S);
    T('GG440 build is live', ghosts.length ? 'FAIL' : 'PASS',
      ghosts.length ? `stale keys still present: ${ghosts.join(', ')} \u2014 RE-UNZIP AND RESTART :7700`
                    : 'removed keys are gone');

    const missing = EXPECT_KEYS.filter(k => !(k in S));
    T(`counter surface (${EXPECT_KEYS.length} keys)`, missing.length ? 'FAIL' : 'PASS',
      missing.length ? `missing: ${missing.join(', ')}` : 'all present');

    const unlabelled = Object.keys(S).filter(k => !PC?._labels?.[k]);
    T('every counter has a label', unlabelled.length ? 'FAIL' : 'PASS',
      unlabelled.length ? `unlabelled: ${unlabelled.join(', ')}` : 'registry is symmetric');

    const on = PC?.active?.();
    if (typeof on !== 'boolean') T('PhysicsCounter.active()', 'FAIL', 'not a boolean');
    else if (!on) T('PhysicsCounter.active()', 'UNKNOWN',
      'counters are GATED OFF \u2014 open the debug master or place a stat widget, then re-run');
    else T('PhysicsCounter.active()', 'PASS', 'counting');

    const bodies = state?.bodies?.length ?? 0;
    if (!on) T('counters are moving', 'UNKNOWN', 'gate is off');
    else if (bodies < 2) T('counters are moving', 'UNKNOWN', `only ${bodies} bodies \u2014 spawn some and re-run`);
    else if (!S.particlesIntegrated) T('counters are moving', 'FAIL', 'particlesIntegrated is 0 with bodies present');
    else T('counters are moving', 'PASS', `${S.particlesIntegrated} particle-substeps`);

    const live = on && bodies >= 2 && S.particlesIntegrated > 0;
    const INV = (name, ok, note) => T(name, live ? (ok ? 'PASS' : 'FAIL') : 'UNKNOWN', live ? note : 'no live reading');

    const sunAll  = S.gravSunMap + S.gravSunExact;
    const roadAll = S.gravGrid + S.gravGhostFar + S.gravLegacy;
    const pI = S.particlesIntegrated;

    const ghostRan = roadAll < pI * 0.999;
    INV('sun roads sum to particles', sunAll === roadAll,
      `${sunAll} sun vs ${roadAll} planet \u2014 must match each other exactly`);
    INV('road mix vs particlesIntegrated', roadAll === pI || ghostRan,
      roadAll === pI ? `${roadAll} = ${pI}`
        : `${roadAll} of ${pI} \u2014 ghost ticks ran; mix excludes them (known, GG440)`);

    INV('springsSolved \u2264 springsDue', S.springsSolved <= S.springsDue,
      `${S.springsSolved} / ${S.springsDue}`);
    INV('collision pairs near \u2264 tested', S.collisionPairsNear <= S.collisionPairsTested,
      `${S.collisionPairsNear} / ${S.collisionPairsTested}`);
    INV('resolved \u2264 particle tests', S.collisionsResolved <= S.collisionsTested,
      `${S.collisionsResolved} / ${S.collisionsTested}`);
    INV('tunnel risk \u2264 particle tests', S.collisionsTunnelRisk <= S.collisionsTested,
      `${S.collisionsTunnelRisk} / ${S.collisionsTested}`);

    const anyCheck = S.gravNearChecks + S.gravFarNearChecks + S.gravLegacyChecks;
    if (!live) T('check split is populated', 'UNKNOWN', 'no live reading');
    else if (anyCheck > 0) T('check split is populated', 'PASS',
      `near ${S.gravNearChecks} / farCOM ${S.gravFarNearChecks} / legacy ${S.gravLegacyChecks}`);
    else T('check split is populated', 'FAIL', 'all three exact-eval counters are 0 under load');

    if (!live) T('tunnel gate (stride precondition)', 'UNKNOWN', 'no live reading');
    else if (S.collisionsTunnelRisk === 0) T('tunnel gate (stride precondition)', 'PASS',
      'clear \u2014 stride may be argued for');
    else T('tunnel gate (stride precondition)', 'UNKNOWN',
      `${S.collisionsTunnelRisk} risk pair(s) \u2014 over-reports by design; NOT proof of a tunnel`);

    const head = `PASS ${pass}   FAIL ${fail}   UNKNOWN ${unk}`;
    const verdict = fail > 0
      ? 'THE INSTRUMENT IS BROKEN. Nothing measured through it counts until this reads 0 FAIL.'
      : unk > 0
        ? 'NOT PROVEN. Every UNKNOWN is a reading this run could not take \u2014 read the notes and re-run.'
        : 'THE BOT WORKS AND THE COUNTERS ARE CONSISTENT.';

    this._report('FIDELITY SELF-TEST',
      head + '\n' + '-'.repeat(72) + '\n' + R.join('\n') + '\n' + '-'.repeat(72) + '\n' + verdict);
  },
};

export default fidelity;
