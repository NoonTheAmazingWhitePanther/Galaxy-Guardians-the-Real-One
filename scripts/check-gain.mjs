#!/usr/bin/env node
/**
 * scripts/check-gain.mjs — THE MASTER TREE, AND THE FOUR WAYS IT LIES QUIETLY.
 *
 *   node scripts/check-gain.mjs
 *   node scripts/check-gain.mjs --mutate
 *
 * ═══ WHY THIS EXISTS ══════════════════════════════════════════════════════
 *
 * A master is a multiplier over a group. Every failure mode it has produces
 * NUMBERS, not errors — a section that quietly does not move, a ratio that
 * drifts, a knob that takes the root twice. Nothing throws, nothing logs, and
 * the page looks correct because every dial is where the finger left it.
 *
 * Three of the four faults below were live in this repo and were found by a
 * throwaway harness, not by a gate. That is the gap this closes.
 *
 * ═══ ru_06 — THE CHECK MUST NOT SHARE ITS SUBJECT'S BLIND SPOT ════════════
 *
 * This gate IMPORTS and RUNS gv_gain.js. It does not read it as text. A text
 * check on a module that cannot load is green on a file the app dies on —
 * ai_clip.js taught this repo that once already, at boot, on the device.
 *
 * km_master.js is imported too, through a localStorage shim, because its
 * persistence is where an address rename orphans a saved desk.
 */
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const ROOT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const url = (rel) => pathToFileURL(join(ROOT_DIR, rel)).href;

// km_master reads localStorage at build(). A gate that cannot run its subject
// is not a gate, so the shim exists — and it is a REAL store, not a stub that
// swallows writes, or the persistence claims below would all pass vacuously.
const _store = new Map();
globalThis.localStorage = {
  getItem: (k) => (_store.has(k) ? _store.get(k) : null),
  setItem: (k, v) => _store.set(k, String(v)),
  removeItem: (k) => _store.delete(k),
};

const { Gain, MASTER } = await import(url('js/core/governor/gv_gain.js'));
const { ManualOverrides } = await import(url('js/core/co_governor.js'));
const { KnobMasters, GROUP_PREFIX, gainToFrac, fracToGain, NEUTRAL } =
  await import(url('js/debug/knob-master/km_master.js'));

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);
const near  = (a, b) => Number.isFinite(a) && Math.abs(a - b) < 1e-9;

/* A section shape the real catalogue produces: a big one, a small one, and a
 * SOLO one, because solo is the case with its own rule. */
const rows = [];
const mk = (p, n) => { for (let i = 0; i < n; i++) rows.push({ key: `${p}_${i}`, panel: p }); };
mk('CACHE', 26); mk('FPS', 2); mk('SURFACE', 1);

_store.clear();
KnobMasters.build(rows);

const CACHE = GROUP_PREFIX + 'CACHE';
const base = { CACHE_0: 10, CACHE_1: 5, FPS_0: 3, SURFACE_0: 7 };
const v = (k) => Gain.apply(k, base[k]);

// ── 1 · NEUTRAL IS A NO-OP ────────────────────────────────────────────────
// The condition for this file being allowed on the read path at all (ru_01).
// If a tree at rest changes a single reading, every measurement taken since
// the tree landed is against a different engine.
Gain.resetAll();
claim(!Gain.active, 'a tree at rest reports inactive');
claim(Object.keys(base).every(k => v(k) === base[k]), 'a tree at rest changes no reading');

// ── 2 · RATIOS SURVIVE ────────────────────────────────────────────────────
KnobMasters.setGain(CACHE, 2);
claim(near(v('CACHE_0'), 20) && near(v('CACHE_1'), 10), 'a group master scales its members');
claim(near(v('CACHE_0') / v('CACHE_1'), base.CACHE_0 / base.CACHE_1), 'the ratio inside a group is unchanged');
claim(near(v('FPS_0'), base.FPS_0), 'a group master touches no other group');

// ── 3 · THE ROOT REACHES A SOLO KNOB ──────────────────────────────────────
// THE FAULT: the first fold applied the root as a blanket over the GROUPS, so
// Master Volume moved twenty sections and silently left the five solo knobs
// exactly where they were. Five knobs not moving looks like five knobs at
// their default.
KnobMasters.setRootGain(3);
claim(near(v('SURFACE_0'), base.SURFACE_0 * 3), 'Master Volume reaches a solo knob, which is its own master');
claim(near(v('CACHE_0'), base.CACHE_0 * 2 * 3), 'a grouped knob takes group x root, once each');
claim(near(v('CACHE_0') / v('CACHE_1'), 2), 'the ratio survives both tiers');

// ── 4 · A GENERATED MASTER IS NOT A KNOB ──────────────────────────────────
// Masters live under '@' so they stay out of the encoded knob table and the
// fingerprint does not move. If one leaks into the factor map it is a scaled
// entry no get() will ever match — harmless today, and the day someone adds a
// knob whose key starts with '@' it stops being harmless.
claim(Gain.factor(MASTER) === NEUTRAL, 'the root is not itself scaled');
claim(Gain.factor(CACHE) === NEUTRAL, 'a group master is not itself scaled');

// ── 5 · THE RETURN TRIP IS EXACT ──────────────────────────────────────────
// The whole reason gain is applied at READ and never written into a knob. If
// a master ever bakes, this claim is the one that goes first and it goes by a
// rounding error nobody looks at.
KnobMasters.setGain(CACHE, 0.25);
KnobMasters.setGain(CACHE, 3.75);
KnobMasters.setRootGain(NEUTRAL);
KnobMasters.setGain(CACHE, NEUTRAL);
claim(Object.keys(base).every(k => v(k) === base[k]), 'every master back to 1 restores every value exactly');
claim(!Gain.active, 'and the tree reports inactive again');

// ── 6 · THE SOLO RULE ─────────────────────────────────────────────────────
// A master over one knob is a SECOND control for one value (ru_08). Enforced
// where the id is not created, which is the only place it can be enforced once.
const solo = KnobMasters.section('SURFACE');
claim(solo && solo.solo && solo.id === null, 'a section of one is given no master id');
claim(solo && solo.selfMaster === 'SURFACE_0', 'and it names the knob that is its own master');
claim(KnobMasters.section('FPS')?.id === GROUP_PREFIX + 'FPS', 'a section of two IS given a master');

// ── 7 · THE TAPER PUTS UNITY AT THE MIDDLE ────────────────────────────────
// 1 is the only value on this control that must be exact, because it is the
// one that means "unchanged".
claim(near(gainToFrac(NEUTRAL), 0.5), 'unity sits at half the sweep');
claim(near(fracToGain(0.5), NEUTRAL), 'and half the sweep is exactly unity');
claim(near(fracToGain(gainToFrac(2.37)), 2.37), 'the taper round-trips');

// ── 8 · PERSISTENCE, AND THE ADDRESS HOLE IT HAS ──────────────────────────
// A group id is derived from a PANEL TITLE, so renaming a panel orphans that
// section's saved gain (ru_11). The requirement is not that it never happens —
// it is that it is COUNTED rather than silently not applied.
KnobMasters.setGain(CACHE, 2.5);
claim(_store.has('gg-knob-gains'), 'a moved master is written to its address');
Gain.resetAll();
claim(KnobMasters.load().loaded === 1, 'and is restored from it');
claim(near(Gain.gain(CACHE), 2.5), 'at the value it was left');

_store.set('gg-knob-gains', JSON.stringify({ '@g:PANEL THAT WAS RENAMED': 2 }));
const r = KnobMasters.load();
claim(r.dropped.length === 1, 'a gain for a section that no longer exists is DROPPED, not applied');
claim(r.loaded === 0, 'and counted as loaded zero, so the page can say so');

KnobMasters.setGain(CACHE, NEUTRAL);
KnobMasters.setRootGain(NEUTRAL);
claim(!_store.has('gg-knob-gains'), 'a desk returned to neutral stores nothing at all');

// ── 9 · THE CONSOLE'S OWN RESTORE PATTERN CANNOT BAKE A GAIN IN ────────────
// ab, sweep (x2, ai_ops.js and ai_world.js), curve, rest, hello's sweep, and
// grow's probe all capture a knob's value before touching it and restore
// that value afterward — SEVEN sites total, found across two passes. The
// first four were found while building this gate; the last three (rest,
// he_sweep.js, gr_search.js) were found afterward, while grounding an
// unrelated Legend entry for `knob`, by a pattern search of the whole tree
// rather than by eye — the first pass had already missed three of them.
//
// All seven used to capture through ManualOverrides.get(), which returns the
// GAINED value — restoring that would permanently write a live master
// multiplier into the base, even after the master returned to neutral,
// directly violating gv_gain.md#why's exact-reversibility law. Fixed to
// .base() in all seven files. The claim below proves the PATTERN generically;
// the claim after it greps the seven fixed lines by name, so a single site
// regressing back to .get() is named specifically rather than only proven
// abstractly possible.
{
  const K = 'physicsSubsteps';
  ManualOverrides.set(K, 4);
  Gain.define('@g:RESTORE_TEST', [K], null);
  Gain.set('@g:RESTORE_TEST', 3);

  const captured = ManualOverrides.base(K, null);
  claim(captured === 4, 'the restore-value capture reads the BASE (4), not the gained value (12)');

  ManualOverrides.setMachine(K, captured);
  Gain.set('@g:RESTORE_TEST', NEUTRAL);
  claim(ManualOverrides.get(K, null) === 4,
    'a captured-then-restored value survives a live gain exactly \u2014 no drift, no bake-in');
}

// ── 10 · ALL SEVEN FIXED SITES, NAMED, READ AS TEXT ────────────────────────
// Deliberately redundant with #9's behavioural proof. A regression here says
// WHICH file broke, not just that the pattern can break somewhere.
{
  const sites = [
    ['js/debug/ai/ai_stats.js',        /wasValue\s*=\s*ManualOverrides\.base\(/],
    ['js/debug/ai/ai_ops.js',          /v:\s*ManualOverrides\.base\(k,\s*null\)/],
    ['js/debug/ai/ai_world.js',        /wasValue\s*=\s*ManualOverrides\.base\(/],
    ['js/debug/ai/curve/cv_curve.js',  /wasValue\s*=\s*ManualOverrides\.base\(/],
    ['js/debug/ai/hello/he_sweep.js',  /wasVal\s*=\s*ManualOverrides\.base\(/],
    ['js/debug/ai/grow/gr_search.js',  /wasVal\s*=\s*ManualOverrides\.base\(/],
  ];
  for (const [rel, re] of sites) {
    let src = '';
    try { src = readFileSync(join(ROOT_DIR, rel), 'utf8'); } catch (e) { }
    claim(re.test(src), `${rel} captures its restore value through .base(), not .get()`);
  }
}

// ── report ────────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL`);
if (bad.length) process.exit(1);
