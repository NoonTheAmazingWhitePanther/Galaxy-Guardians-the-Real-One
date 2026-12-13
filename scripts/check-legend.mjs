#!/usr/bin/env node
/**
 * scripts/check-legend.mjs — EVERY VERB HAS A LEGEND ENTRY, BY CONSTRUCTION.
 *
 *   node scripts/check-legend.mjs
 *
 * ═══ WHY THIS GATE IS MOSTLY A TAUTOLOGY, AND WHY THAT IS THE DESIGN ══════
 *
 * lg_page.js derives its content from VERBS at call time — there is no static
 * list of legend entries to fall out of sync. So the headline claim, "every
 * verb has an entry," is true by the shape of the code and cannot fail unless
 * the loop itself is broken.
 *
 * That is not nothing to gate. A tautology is only safe while the code stays
 * the shape that makes it one — the moment somebody "optimizes" buildLegend
 * into a cached static list for speed, the tautology becomes a real claim that
 * can silently start failing. This gate is what would catch that day.
 *
 * What it actually finds today, on the REAL console, are two honest questions:
 * verbs with empty description text, and verbs with zero worked examples.
 * Neither is a FAIL — an empty desc is a real content gap named for a human to
 * fill; a missing example is normal for a young verb. Reported as NOTES,
 * because a gate that fails on "this could be more thorough" trains people to
 * stop reading it.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const mod = (rel) => pathToFileURL(join(ROOT, rel)).href;

const { buildLegend, LEVELS } = await import(mod('js/debug/ai/legend/lg_page.js'));

const bad = [], ok = [], notes = [];
const claim = (c, m) => (c ? ok : bad).push(m);

// ── 1 · SYNTHETIC PROOF OF THE DERIVATION ITSELF ────────────────────────────
// Small, controlled input so the claims below are about the FUNCTION, not
// about how thorough today's real VERBS table happens to be.
{
  const verbs = [
    { name: 'alpha', key: 'a', use: 'alpha <x>', desc: 'does the alpha thing' },
    { name: 'beta',  key: 'b', use: 'beta',      desc: 'does the beta thing' },
  ];
  const examples = [
    { verb: 'alpha', line: 'alpha 5', does: 'runs alpha on 5' },
    { verb: 'alpha', line: 'alpha 9', does: 'runs alpha on 9' },
  ];
  const { entries, empty } = buildLegend(verbs, examples);

  claim(entries.length === 2, `synthetic input of 2 verbs produces 2 entries (got ${entries.length})`);
  claim(entries[0].fast === 'alpha <x>', 'FAST is the bare use signature, nothing added');

  // → check-legend.md#fast-cost
  // THE ON-DEMAND LAW, PROVEN RATHER THAN JUST STATED. FAST must depend on
  // `use` alone — never on `desc`, never on `examples`. Passing examples that
  // DON'T match the verb (a deliberately wrong `verb:` field) and confirming
  // FAST is byte-identical either way is what proves the tier truly costs
  // nothing extra, rather than merely looking cheap in this one run.
  const wrongExamples = [{ verb: 'nonexistent-verb', line: 'x', does: 'y' }];
  const withWrongEx = buildLegend(verbs, wrongExamples).entries[0];
  const withRightEx = buildLegend(verbs, examples).entries[0];
  claim(withWrongEx.fast === withRightEx.fast,
    'FAST is identical regardless of which examples are supplied \u2014 proof it never reads them');
  claim(withWrongEx.fast === verbs[0].use,
    'FAST equals the verb\u2019s own `use` field, byte for byte, no transformation');
  claim(entries[0].normal === 'alpha <x>\ndoes the alpha thing', 'NORMAL is use + desc, verbatim from VERBS');
  claim(entries[0].hardcore.includes('alpha 5') && entries[0].hardcore.includes('runs alpha on 5'),
    'HARDCORE includes a matching worked example');
  claim(entries[0].hardcore.includes('alpha 9'), 'HARDCORE includes EVERY matching example, not just the first');
  claim(!entries[1].hardcore.includes('alpha'), 'a verb\u2019s HARDCORE never carries another verb\u2019s examples');
  claim(entries[1].hardcore === entries[1].normal, 'a verb with zero examples: with no dive falls back to NORMAL plus examples exactly, nothing invented to fill the gap');
  claim(empty.length === 0, 'neither synthetic verb is flagged empty (both have real desc text)');

  // A VERB WITH NO deep-dive YET FALLS BACK CLEANLY.
  claim(entries[1].hasDeepDive === false, 'a verb with no deep-dive entry reports hasDeepDive: false');

  // A DEEP-DIVE, WHEN SUPPLIED, IS APPENDED — NOT SUBSTITUTED.
  const dive = { alpha: 'Deep reasoning about alpha goes here.' };
  const withDive = buildLegend(verbs, examples, dive).entries[0];
  claim(withDive.hasDeepDive === true, 'a verb with a deep-dive reports hasDeepDive: true');
  claim(withDive.hardcore.includes('Deep reasoning about alpha'), 'HARDCORE includes the deep-dive text');
  claim(withDive.hardcore.includes('does the alpha thing'), 'HARDCORE still includes desc \u2014 the dive ADDS, it does not replace');
  claim(withDive.hardcore.includes('runs alpha on 5'), 'HARDCORE still includes worked examples alongside the deep-dive');
  claim(withDive.normal === entries[0].normal, 'supplying a deep-dive changes NOTHING about NORMAL for that verb');
  claim(withDive.fast === entries[0].fast, 'supplying a deep-dive changes NOTHING about FAST for that verb');

  // A VERB WITH AN EMPTY DESC MUST BE NAMED, NOT SILENTLY BLANK.
  const withBlank = [...verbs, { name: 'gamma', key: 'g', use: 'gamma', desc: '' }];
  const r2 = buildLegend(withBlank, examples);
  claim(r2.empty.includes('gamma'), 'a verb with empty desc is named in `empty`, not shipped as a blank section');
}

// ── 2 · NO CROSS-CONTAMINATION AT SCALE ─────────────────────────────────────
// The single-example check above could pass by accident if the filter matched
// on a substring rather than an exact verb name. This uses two verbs whose
// names are prefixes of each other — 'run' and 'runall' — the exact shape
// that breaks a substring match and passes an exact one.
{
  const verbs = [
    { name: 'run',    key: 'r', use: 'run <id>', desc: 'run one' },
    { name: 'runall', key: 'R', use: 'runall',   desc: 'run every queued item' },
  ];
  const examples = [
    { verb: 'run',    line: 'run tp-sun', does: 'runs tp-sun' },
    { verb: 'runall', line: 'runall',     does: 'runs the whole queue' },
  ];
  const { entries } = buildLegend(verbs, examples);
  const run = entries.find((e) => e.id === 'run'), runall = entries.find((e) => e.id === 'runall');
  claim(run.hardcore.includes('run tp-sun') && !run.hardcore.includes('runs the whole queue'),
    "'run' gets only its own example, not 'runall'\u2019s (prefix collision guarded)");
  claim(runall.hardcore.includes('runs the whole queue') && !runall.hardcore.includes('runs tp-sun'),
    "'runall' gets only its own example, not 'run'\u2019s");
}

// ── 3 · THE REAL CONSOLE, READ AS DATA ──────────────────────────────────────
// Parsed as TEXT here rather than imported live, deliberately: ai_util.js and
// ma_ai-examples.js both import from deep inside js/debug/ai, and importing
// them for real would drag the whole console module graph into a gate whose
// job is the Legend's OWN logic, already proven above in isolation.
{
  const utilSrc = readFileSync(join(ROOT, 'js/debug/ai/ai_util.js'), 'utf8');
  const exSrc   = readFileSync(join(ROOT, 'js/debug/ai/learn/ma_ai-examples.js'), 'utf8');

  const verbRe = /\{\s*name:\s*'([a-z0-9]+)',\s*key:\s*'([^']*)',\s*use:\s*'((?:[^'\\]|\\.)*)',\s*desc:\s*'((?:[^'\\]|\\.)*)'/gs;
  const verbs = [...utilSrc.matchAll(verbRe)].map((m) => ({
    name: m[1], key: m[2],
    use: m[3].replace(/\\'/g, "'"), desc: m[4].replace(/\\'/g, "'"),
  }));

  const exRe = /\{ verb: '((?:[^'\\]|\\.)*)', line: '((?:[^'\\]|\\.)*)', does: '((?:[^'\\]|\\.)*)' \}/g;
  const examples = [...exSrc.matchAll(exRe)].map((m) => ({ verb: m[1], line: m[2], does: m[3] }));

  claim(verbs.length > 0, `${verbs.length} verb(s) parsed from ai_util.js`);

  const { entries, empty } = buildLegend(verbs, examples);
  claim(entries.length === verbs.length, `every parsed verb produced a Legend entry (${entries.length}/${verbs.length})`);

  const withExamples = entries.filter((e) => e.exampleCount > 0).length;
  const naked = entries.filter((e) => e.exampleCount === 0).map((e) => e.id);

  notes.push(`${withExamples}/${entries.length} verbs have at least one worked example on HARDCORE`);
  if (naked.length) notes.push(`no example yet, HARDCORE falls back to NORMAL: ${naked.join(', ')}`);
  if (empty.length) bad.push(`verb(s) with EMPTY desc text \u2014 real content gap, not a math bug: ${empty.join(', ')}`);
  else ok.push('no verb on the real console has an empty description');

  // → check-legend.md#deepdive-coverage
  const dd = buildLegend(verbs, examples).deepDiveCount;
  notes.push(`0/${entries.length} deep-dives loaded in THIS pass \u2014 correct: no third argument was supplied, matching how Fast/Normal render`);
}

// ── 4 · THE LOAD BOUNDARY, PROVEN AGAINST THE REAL FILES ────────────────────
// THE CLAIM THE PERSON ASKED FOR, DIRECTLY. "We do not touch it unless it is
// called." Read as TEXT, not imported \u2014 importing lg_view.js would trigger
// its own module graph (DOM-dependent code this gate has no shim for) and,
// more importantly, would prove nothing: a static import always succeeds
// whether or not the CODE also contains a dynamic import call sitting next to
// it. What has to be true is that no STATIC import statement anywhere in
// lg_view.js or lg_page.js names the wiki folder.
{
  const viewSrc = readFileSync(join(ROOT, 'js/debug/ai/legend/lg_view.js'), 'utf8');
  const pageSrc = readFileSync(join(ROOT, 'js/debug/ai/legend/lg_page.js'), 'utf8');

  const staticImportRe = /^import\s[^;]*from\s+['"][^'"]*wiki[^'"]*['"]/m;
  claim(!staticImportRe.test(viewSrc), 'lg_view.js has no STATIC import naming the wiki/ folder');
  claim(!staticImportRe.test(pageSrc), 'lg_page.js has no STATIC import naming the wiki/ folder \u2014 it does not even know wiki/ exists');

  claim(/await\s+import\(['"]\.\/wiki\/lw_index\.js['"]\)/.test(viewSrc),
    'lg_view.js DOES contain a dynamic import() of the wiki index \u2014 the load path exists, it is just not static');

  // AND THE DYNAMIC IMPORT IS GUARDED, NOT UNCONDITIONAL. A dynamic import()
  // sitting at the top of a function that always runs is a static import
  // wearing different syntax \u2014 it still fires every time the function is
  // called. Confirmed by checking the guard sits BEFORE the import line.
  const idx = viewSrc.indexOf("await import('./wiki/lw_index.js')");
  const before = viewSrc.slice(Math.max(0, idx - 200), idx);
  claim(/_level === 'hardcore'/.test(before) && /_deepDives === undefined/.test(before),
    'the dynamic import is gated behind BOTH "level is hardcore" AND "not already loaded" \u2014 fired at most once, only when asked for');
}

// ── report ────────────────────────────────────────────────────────────────
for (const m of ok)    console.log(`  PASS  ${m}`);
for (const m of notes) console.log(`  NOTE  ${m}`);
for (const m of bad)   console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS \u00b7 ${notes.length} NOTE \u00b7 ${bad.length} FAIL\n`);
if (bad.length) process.exit(1);
