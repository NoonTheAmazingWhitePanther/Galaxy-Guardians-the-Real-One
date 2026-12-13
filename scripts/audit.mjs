#!/usr/bin/env node
/**
 * scripts/audit.mjs — Galaxy Guardians standing audits.
 *
 * Run from the repo root:   node scripts/audit.mjs
 * Exits 0 when every audit passes, 1 when any fails. It reads source; it
 * never modifies anything.
 *
 * ── WHY THIS FILE EXISTS ──────────────────────────────────────────────────
 *
 * docs/todo/to_audits.md states the discipline: "an audit that is run once is
 * an event. An audit that is re-run is a law." Every check below was a dozen
 * lines of Python run by hand at some point, and every one of them has already
 * caught a real bug — which is exactly why leaving them as hand-typed one-offs
 * was the wrong place for them. A check nobody can run in one command is a
 * check that gets run when someone remembers to be suspicious.
 *
 * ── THE AUDITS ────────────────────────────────────────────────────────────
 *
 *   1. KNOB COVERAGE          every registry knob has a panel row
 *   2. PANEL SHADOWING        no duplicate panel id; every panel declares a page
 *   3. KNOB DEFAULTS          registry default === call-site fallback
 *   4. DANGLING IMPORTS       every relative import resolves
 *   5. ORPHAN MODULES         every module is reachable from the import graph
 *   6. PROBE NESTING          every MsProbe namespace is declared in NEST/NEST_EXACT
 *   7. RECIPES                every recipe verb and knob reference resolves
 *   8. THE SCALE              the constants co_scale.js was derived against
 *
 * Audit 2 exists because audit 1 had a blind spot that cost two knobs. The
 * coverage audit unions knob references across every file in panels/. The
 * LOADER does not: two files carrying the same `id` are one panel and one
 * silently discarded file, so a knob whose only row lives in the discarded
 * file counts as covered while being unreachable in the app. springSoA and
 * springFastLen sat in `pa_physics-1.json` exactly that way, and coverage
 * reported 113/113 clean the whole time. **A file on disk is not a panel.**
 *
 * Audit 3 exists because ManualOverrides.get(key, fallback) returns the
 * CALLER's fallback whenever isManual is false, so a registry `value` can
 * silently never apply — while the PANEL displays that registry value. The two
 * disagreeing means the panel lies about what the engine runs. It has caught
 * four: dormancyStage2, queOpsBudget, sunBake, sunTentacles.
 *
 * ── KNOWN LIMIT, STATED SO IT IS NOT MISTAKEN FOR COVERAGE ────────────────
 *
 * Audit 3 only sees knobs read through `ManualOverrides.get(...)` and the
 * local `_k(...)` helpers. Knobs are ALSO read through `_ov(...)`, panel-style
 * `im(...)`, `window._ManualOverrides?.get(...)`, and by `resKnob:` string
 * indirection in ma_map-rule.js. Those paths are not parsed. A naive sweep
 * that ignores this reports ~42 knobs as "never read", which is wrong — they
 * are read, just not through a spelling this script matches. So audit 3
 * reports MISMATCHES it can prove and does not claim a coverage number.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, normalize, relative } from 'node:path';

const ROOT = process.cwd();
let failures = 0;
const fail = (msg) => { failures++; console.log(`   ✗ ${msg}`); };
const pass = (msg) => console.log(`   ✓ ${msg}`);

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const rel = (p) => relative(ROOT, p).split('\\').join('/');
// Comments hide false positives in every audit below: a commented-out import
// is not an import, and a usage example in a header is not a call site.
const decomment = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');

const files    = walk(join(ROOT, 'js')).map(rel);
const jsFiles  = files.filter(f => f.endsWith('.js'));
const src      = new Map(jsFiles.map(f => [f, readFileSync(f, 'utf8')]));
const panelDir = 'js/debug/panels';
const panels   = files.filter(f => f.startsWith(panelDir) && f.endsWith('.json'));

// ── The registry ──────────────────────────────────────────────────────────
// THE KNOB TABLE lives in gv_knobs.js since co_governor.js became a barrel
// (2026-08-02). Falls back to the old path so an older tree still audits.
const govText = src.get('js/core/governor/gv_knobs.js') || src.get('js/core/co_governor.js') || '';
const registry = new Map();
for (const m of govText.matchAll(
  /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*:\s*\{\s*isManual:\s*(?:true|false)\s*,\s*value:\s*([^\s,}]+)/gm)) {
  registry.set(m[1], m[2].trim());
}

const num = (v) => {
  const t = String(v).trim().replace(/,$/, '');
  if (t === 'true') return 1;
  if (t === 'false') return 0;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

console.log(`\nGalaxy Guardians — standing audits`);
console.log(`${jsFiles.length} modules · ${panels.length} panel files · ${registry.size} registry knobs\n`);

// ── 1 + 2. PANELS ─────────────────────────────────────────────────────────
console.log('1+2. PANEL DECLARATIONS');
const panelKnobs = new Set();
const byId = new Map();
const noPage = [];
for (const p of panels) {
  const text = readFileSync(p, 'utf8');
  for (const m of text.matchAll(/ManualOverrides\.([A-Za-z0-9_]+)\.value/g)) panelKnobs.add(m[1]);
  let doc;
  try { doc = JSON.parse(text); }
  catch (e) { fail(`${p} is not valid JSON — ${e.message}`); continue; }
  for (const e of (Array.isArray(doc) ? doc : [doc])) {
    if (!e || typeof e !== 'object') continue;
    if (e.id) { if (!byId.has(e.id)) byId.set(e.id, []); byId.get(e.id).push(p); }
    if (!('page' in e)) noPage.push(p);
  }
}
let shadowed = 0;
for (const [id, list] of byId) {
  if (list.length > 1) { fail(`duplicate panel id "${id}" in ${list.length} files: ${list.join(', ')}`); shadowed++; }
}
if (!shadowed) pass('no duplicate panel ids — every file on disk is a real panel');
if (noPage.length) fail(`${noPage.length} panel(s) declare no "page" (they fall back to CONFIGURATIONS, where a duplicate hides): ${noPage.join(', ')}`);
else pass('every panel declares a page');

const orphanKnobs = [...registry.keys()].filter(k => !panelKnobs.has(k)).sort();
if (orphanKnobs.length) fail(`${orphanKnobs.length} knob(s) with no panel row: ${orphanKnobs.join(', ')}`);
else pass(`knob coverage ${registry.size}/${registry.size} — every knob has a home`);

// ── 3. KNOB DEFAULTS ──────────────────────────────────────────────────────
console.log('\n3. REGISTRY vs CALL-SITE DEFAULTS');
let mismatches = 0, callSites = 0;
for (const [f, raw] of src) {
  for (const m of decomment(raw).matchAll(
    /(?:ManualOverrides\.get|\b_k)\(\s*['"]([A-Za-z0-9_]+)['"]\s*,\s*([^,)]+)/g)) {
    const [key, fb] = [m[1], m[2]];
    if (!registry.has(key)) continue;
    callSites++;
    const r = num(registry.get(key)), c = num(fb);
    if (r === null || c === null) continue;
    if (Math.abs(r - c) > 1e-9) {
      fail(`${key}: registry=${registry.get(key)} but call site passes ${fb.trim()} — the panel shows the registry value, the engine runs the fallback (${f})`);
      mismatches++;
    }
  }
}
if (!mismatches) pass(`${callSites} call sites checked, every registry default matches its fallback`);

// ── 4 + 5. THE IMPORT GRAPH ───────────────────────────────────────────────
console.log('\n4+5. THE IMPORT GRAPH');
const known = new Set(files);
const imported = new Set();
let dangling = 0;
const PATTERNS = [
  /from\s+['"]([^'"]+)['"]/g,          // named / default
  /^\s*import\s+['"]([^'"]+)['"]/gm,   // bare side-effect: import './x.js'
  /import\s*\(\s*['"]([^'"]+)['"]/g,   // dynamic
];
for (const [f, raw] of src) {
  const clean = decomment(raw);
  for (const re of PATTERNS) {
    for (const m of clean.matchAll(re)) {
      const spec = m[1];
      if (!spec.startsWith('.')) continue;
      const target = normalize(join(dirname(f), spec)).split('\\').join('/');
      imported.add(target);
      if (!known.has(target)) { fail(`dangling import in ${f} → ${spec}`); dangling++; }
    }
  }
}
if (existsSync('index.html')) {
  for (const m of readFileSync('index.html', 'utf8').matchAll(/src="([^"]+\.js)"/g)) {
    imported.add(normalize(m[1]).split('\\').join('/'));
  }
}
if (!dangling) pass(`0 dangling imports`);
// ── KNOWN_UNWIRED ────────────────────────────────────────────────────────
// A module that nothing imports is usually a corpse. Occasionally it is a
// FOUNDATION: the executable form of a declared law, written before its
// consumers on purpose. Those two look identical to an import graph and are
// opposites in every way that matters, so the difference is declared here
// rather than inferred — with the condition for removal attached, so the
// list cannot quietly become a place where dead code hides.
const KNOWN_UNWIRED = {
  'js/core/co_quality-ladder.js':
    'executable form of rules.md §13. Remove from this list when the event ' +
    'schedule calls committable(), which is what COMMIT was added for.',
};
const orphanModules = jsFiles.filter(f => !imported.has(f) && !KNOWN_UNWIRED[f]).sort();
const declared = jsFiles.filter(f => !imported.has(f) && KNOWN_UNWIRED[f]).sort();
for (const d of declared) console.log(`   • ${d}\n       declared foundation — ${KNOWN_UNWIRED[d]}`);
if (orphanModules.length) {
  fail(`${orphanModules.length} module(s) unreachable from the import graph:`);
  for (const o of orphanModules) console.log(`        ${o}`);
  console.log('        (A dead module is worse than a missing one: it reads as the');
  console.log('         authority on a thing it no longer governs. Delete it, or wire');
  console.log('         it — but if it is the executable form of a declared law, read');
  console.log('         the law before you delete. See docs/todo/js/to_js.md.)');
} else pass('every module is reachable');

// ── 6. PROBE NESTING ──────────────────────────────────────────────────────
console.log('\n6. MSPROBE NESTING');
// NEST and NEST_EXACT moved here when co_ms-probe.js became a barrel (GG438).
// Falls back to the old path so an older tree still audits.
const probeSrc = src.get('js/core/ms-probe/ms_maps.js') || src.get('js/core/co_ms-probe.js') || '';
const grab = (name) => {
  const i = probeSrc.indexOf(`${name}: {`);
  if (i < 0) return '';
  return probeSrc.slice(i, probeSrc.indexOf('\n  },', i));
};
const nestBlock = grab('NEST'), exactBlock = grab('NEST_EXACT');
const namespaces = new Set([...nestBlock.matchAll(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*:/gm)].map(m => m[1]));
const exactLabels = new Set([...exactBlock.matchAll(/'([^']+)'\s*:/g)].map(m => m[1]));
const labels = new Set();
for (const [, raw] of src) {
  // `record` WAS MISSING (found GG439). The scan knew call/start/begin and not
  // record — so the count stood at 52 while the tree held more, and every
  // label reported by the §27 RAW-ACCUMULATION pattern was invisible here.
  // That is exactly backwards: a wrapper label (`call`) is recorded where it
  // is written, but a `record` label is handed over somewhere else entirely
  // — `physics.tick.gravity` is accumulated in applyGravity and reported in
  // tickBodies — which makes those the labels most likely to be mis-nested
  // and the ones this check most needed to see.
  for (const m of decomment(raw).matchAll(/MsProbe\.(?:call|start|begin|record)\(\s*'([^']+)'/g)) labels.add(m[1]);
}
const unnested = [...labels].filter(l => !exactLabels.has(l) && !namespaces.has(l.split('.')[0])).sort();
if (unnested.length) {
  fail(`${unnested.length} probe label(s) whose namespace is in neither NEST nor NEST_EXACT — each scores as a ROOT and inflates its real parent's unaccounted:`);
  for (const u of unnested) console.log(`        ${u}`);
} else pass(`${labels.size} probe labels, every namespace declared`);

// ── 7. RECIPES ────────────────────────────────────────────────────────────
//
// A recipe is a script of console verbs, and a typo in one does not surface
// until it is tapped — on the device, mid-session, which is the single worst
// place to discover it. `ab phosphorMode 0 1` looked entirely reasonable and
// named a knob that does not exist (the real gate is trailEnabled); it was
// caught here rather than on the POCO.
console.log('\n7. RECIPES');
// THE RECIPES MOVED TOO (GG438). `ma_ai-recipes.js` became a barrel plus four
// parts in `js/debug/maps/ai-recipes/`, and this line kept reading the barrel
// alone — so it found ZERO recipes and printed "0 recipes, every verb and knob
// reference resolves" as a PASS, on every run, for a session and a half. That
// is the same fault as the verb table three paragraphs down, on the other side
// of the same check, and the comment there says it was fixed "so the count
// cannot silently go to zero again". It guarded the verbs and not the recipes.
// Every path is scanned now, and an empty recipe set is a hard failure.
const recipeSrc = [...src.keys()]
  .filter((k) => k === 'js/debug/maps/ma_ai-recipes.js' || k.startsWith('js/debug/maps/ai-recipes/'))
  .map((k) => src.get(k))
  .join('\n');
// THE VERB TABLE moved to js/debug/ai/ai_util.js when the console was split
// (GG437). Reading the barrel found ZERO verbs, so every one of the 246 recipe
// steps reported "unknown verb" — a checker that fails everything is a checker
// nobody reads. Both paths are scanned so the count cannot silently go to zero
// again, and an empty verb set is now a hard failure in its own right.
const consoleSrc = (src.get('js/debug/ai/ai_util.js') || '')
                 + (src.get('js/debug/de_ai-console.js') || '');
const verbs = new Set([...consoleSrc.matchAll(/\{\s*name:\s*'([a-z]+)'/g)].map(m => m[1]));
if (verbs.size === 0) fail('the verb table resolved to ZERO verbs — the source moved again, fix this script before believing anything below');
let recipeCount = 0, recipeBad = 0;
for (const r of recipeSrc.matchAll(/id:\s*'([a-z0-9-]+)'[\s\S]*?script:\s*\[([\s\S]*?)\n\s*\],/g)) {
  const [, id, body] = r;
  recipeCount++;
  for (const line of [...body.matchAll(/'([^']+)'/g)].map(m => m[1])) {
    const parts = line.trim().split(/\s+/);
    if (!verbs.has(parts[0])) { fail(`recipe "${id}": unknown verb '${parts[0]}'`); recipeBad++; }
    if ((parts[0] === 'ab' || parts[0] === 'knob') && parts[1] && !registry.has(parts[1])) {
      fail(`recipe "${id}": '${parts[0]} ${parts[1]}' names a knob that is not in the registry`);
      recipeBad++;
    }
  }
}
if (recipeCount === 0) fail('the recipe set resolved to ZERO recipes — the source moved again, fix this script before believing this section');
else if (!recipeBad) pass(`${recipeCount} recipes, every verb and knob reference resolves`);

// ── 8. THE SCALE ──────────────────────────────────────────────────────────
//
// co_scale.js turns engine units into SI. It derives everything live, so it
// cannot silently disagree with the engine — but its header carries a worked
// derivation with real numbers in it, and a reader trusts those numbers. If
// GRAV_CONST, SUN.mass or TIMESTEP move, the arithmetic in that comment is
// wrong even though the code still runs. This catches exactly that.
console.log('\n8. THE SCALE');
const scaleSrc = src.get('js/core/co_scale.js') || '';
if (!scaleSrc) {
  fail('js/core/co_scale.js is missing — the engine has no declared units');
} else {
  const stamp = {};
  const block = scaleSrc.slice(scaleSrc.indexOf('SOURCE_STAMP'), scaleSrc.indexOf('export const Scale'));
  for (const m of block.matchAll(/([A-Z_]+):\s*([0-9./ ]+),/g)) {
    stamp[m[1]] = eval(m[2].trim());          // literals only: numbers and 1/60
  }
  const cfgSrc = src.get('js/core/co_config.js') || '';
  const phySrc = src.get('js/config/base/cf_config-physics.js') || '';
  const stateSrc = src.get('js/core/co_state.js') || '';
  const live = {
    GRAV_CONST: Number((cfgSrc.match(/GRAV_CONST:\s*([0-9.]+)/) || [])[1]),
    SUN_MASS:   Number((stateSrc.match(/mass:\s*([0-9.]+)/) || [])[1]),
    TIMESTEP:   eval(((phySrc.match(/TIMESTEP:\s*([0-9./ ]+),/) || [])[1] || '0').trim()),
  };
  let drift = 0;
  for (const k of Object.keys(stamp)) {
    if (!Number.isFinite(live[k])) { fail(`scale: could not read live ${k}`); drift++; continue; }
    if (Math.abs(live[k] - stamp[k]) > 1e-12) {
      fail(`scale: ${k} is ${live[k]} but co_scale.js was derived against ${stamp[k]} — re-run the derivation and update the header`);
      drift++;
    }
  }
  if (!drift) pass(`co_scale.js matches the live constants (G=${live.GRAV_CONST}, M=${live.SUN_MASS}, dt=1/${Math.round(1/live.TIMESTEP)})`);
}

// ── Verdict ───────────────────────────────────────────────────────────────
console.log(failures
  ? `\n${failures} AUDIT FAILURE(S).\n`
  : `\nAll audits pass.\n`);
process.exit(failures ? 1 : 0);
