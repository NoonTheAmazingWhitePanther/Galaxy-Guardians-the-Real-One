#!/usr/bin/env node
// @role: THE CANVAS PALETTE GATE — the debug surface had one accent spelled eighty-four times at twenty alphas across twenty-nine files, which is why nobody could change it; this holds the mirror to the sheet and holds the call sites to the mirror
//
// THE FAULT THIS EXISTS FOR. check-window-css read fp_paint.js's INK block and
// reported the pre-alignment accent gone. It was gone from that block. It was
// alive in twenty-nine other files, including fp_piano.js one directory over,
// and it had been green about that since 1.018. A check that asks one table
// whether one table is clean is not checking the system.
//
// THREE QUESTIONS, IN THREE UNITS.
//   1 · does the mirror equal the sheet?          — one number against one number
//   2 · do the call sites still spell it?         — text, across the whole tree
//   3 · does the palette door actually work?      — behaviour, by running it
//
// The third is the one that matters for what comes next. The accent is meant
// to become editable from inside the running app, and a setter that does not
// invalidate the cache would look like it worked and change nothing. So this
// gate CALLS setAccent and proves the next read differs — a claim that can
// fail, rather than a claim about code that exists.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHEET = 'css/base/01b_window.css';
const MIRROR = 'js/debug/de_ink.js';
const STALE = /130\s*,\s*210\s*,\s*255/;

let pass = 0, fail = 0;
const note = [];
const ok = (c, label) => {
  if (c) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}`); }
  return c;
};
const read = (rel) => {
  const p = join(ROOT, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : null;
};

console.log('\ncheck-canvas-ink — one accent, and a door that opens\n');

// ── 1 · the mirror equals the sheet ────────────────────────────────────────
const sheet = read(SHEET);
if (!ok(sheet !== null, `${SHEET} exists`)) process.exit(1);
const mirror = read(MIRROR);
if (!ok(mirror !== null, `${MIRROR} exists`)) process.exit(1);

const sheetAccent = (sheet.match(/--win-accent-rgb\s*:\s*([^;]+);/) || [])[1];
ok(!!sheetAccent, 'the sheet publishes --win-accent-rgb');
const norm = (s) => (s || '').replace(/\s+/g, '');

const mirrorAccent = (mirror.match(/const DEFAULT_ACCENT\s*=\s*'([^']+)'/) || [])[1];
ok(!!mirrorAccent, 'the mirror declares DEFAULT_ACCENT');
ok(norm(mirrorAccent) === norm(sheetAccent),
  `the mirror's accent equals the sheet's (${norm(mirrorAccent)} vs ${norm(sheetAccent)})`);

// ONE DECLARATION, NOT TWO. A second const is how a mirror grows a second face.
const decls = (mirror.match(/^const DEFAULT_ACCENT\s*=/gm) || []).length;
ok(decls === 1, `DEFAULT_ACCENT is declared exactly once (found ${decls})`);

// ── 2 · no canvas call site still spells it ────────────────────────────────
// THE EXEMPTIONS ARE NAMED AND EACH HAS A REASON. An unexplained exemption is
// a hole; a named one is a todo with a gate attached.
const EXEMPT = new Map([
  ['js/debug/de_ink.js',
    'the mirror itself — its header quotes the stale value to say what it replaced'],
  ['js/debug/fps-piano/fp_paint.js',
    'the Piano mirror — same reason, and check-window-css section 5b owns that folder'],
  ['js/config/base/cf_config-overlay.js',
    'FACTORY DEFAULTS, data only. It feeds --accent-color, which 01b_window.css says is a SEPARATE RULING with a wider blast radius. RULING OWED.'],
  ['js/config/cf_config-index.js',
    'the SAFE_FALLBACK. A fallback that imports cannot be a fallback. RULING OWED with the line above.'],
  ['js/debug/de_stats-export.js',   'DOM cssText, not a canvas surface — out of scope by ruling'],
  ['js/debug/export-config/ec_deliver.js', 'DOM cssText, not a canvas surface — out of scope by ruling'],
  ['js/debug/de_stats-editor.js',   'DOM cssText, not a canvas surface — out of scope by ruling'],
  ['js/ui/ui_update-feed.js',       'the update stack, not a window — out of scope by ruling'],
  ['js/ui/maps/gui-editor/ge_widgets.js', 'the editor/materializer — explicitly out of scope by ruling'],
]);

function walk(dir, out = []) {
  for (const e of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${e}`;
    if (statSync(join(ROOT, rel)).isDirectory()) walk(rel, out);
    else if (e.endsWith('.js')) out.push(rel);
  }
  return out;
}

const all = walk('js');
let offenders = 0, exempted = 0;
for (const rel of all) {
  const src = read(rel) || '';
  if (!STALE.test(src)) continue;
  if (EXEMPT.has(rel)) { exempted++; note.push(`${rel} — ${EXEMPT.get(rel)}`); continue; }
  offenders++;
  ok(false, `${rel} still spells the pre-alignment accent`);
}
ok(offenders === 0,
  `no unexempted file spells 130,210,255 (${all.length} files scanned, ${exempted} exempt)`);

// AN EXEMPTION THAT NO LONGER APPLIES IS A LIE THE GATE TELLS ITSELF. When a
// file is cleaned, its entry must go, or the list slowly becomes fiction.
for (const [rel] of EXEMPT) {
  const src = read(rel);
  if (src === null) { ok(false, `exempt ${rel} exists`); continue; }
  ok(STALE.test(src), `exempt ${rel} still needs its exemption — remove the entry when it does not`);
}

// ── 3 · the call sites read the mirror ─────────────────────────────────────
// A file that imported the door and then kept a literal would pass section 2
// on a technicality. This asks the other way round: every importer must
// actually call it.
let importers = 0;
for (const rel of all) {
  const src = read(rel) || '';
  if (!/from\s+'[^']*de_ink\.js'/.test(src)) continue;
  importers++;
  ok(/\baccent(Rgb)?\s*\(/.test(src), `${rel} imports the mirror and calls it`);
}
ok(importers > 0, `the mirror has consumers (${importers})`);

// ── 4 · the door opens, proved by opening it ───────────────────────────────
// THE ONLY SECTION HERE THAT RUNS ANYTHING. Everything above is text about
// code. This is the code. A cache that is never invalidated is the exact bug
// a palette editor would hit on its first use, and it is invisible to reading.
{
  // A STUB, BECAUSE NODE HAS NO localStorage AND THAT MADE THE TEST A LIE.
  // The persist opt-out assertion below passed with the opt-out DELETED —
  // _store is a silent no-op here, so the mutation could not be seen. ru_06:
  // the check must not share the bug. A recording stub asks the question in a
  // different unit: not "does the flag exist" but "was anything written".
  const writes = [];
  globalThis.localStorage = {
    _v: new Map(),
    getItem(k) { return this._v.has(k) ? this._v.get(k) : null; },
    setItem(k, v) { writes.push(['set', k, v]); this._v.set(k, String(v)); },
    removeItem(k) { writes.push(['remove', k]); this._v.delete(k); },
  };

  const m = await import(new URL('../js/debug/de_ink.js', import.meta.url));
  const before = m.accent(0.5);
  ok(before === `rgba(${norm(sheetAccent).replace(/,/g, ', ')}, 0.5)` ||
     norm(before) === norm(`rgba(${sheetAccent}, 0.5)`),
    `accent(0.5) returns the sheet's accent — ${before}`);

  ok(m.accent(0.5) === before, 'a repeated read returns the SAME string — the cache is a cache');

  ok(m.setAccent('1, 2, 3') === true, 'setAccent accepts a well-formed triple');
  const after = m.accent(0.5);
  ok(after !== before, 'the cache was dropped — the next read is the NEW colour');
  ok(after === 'rgba(1, 2, 3, 0.5)', `the new colour is what was asked for — ${after}`);

  ok(m.setAccent('nonsense') === false, 'setAccent refuses a malformed triple');
  ok(m.setAccent('1, 2') === false, 'setAccent refuses a short triple');
  ok(m.setAccent('1, 2, 999') === false, 'setAccent refuses a channel out of range');
  ok(m.accent(0.5) === after, 'a refused write changed nothing — no half-applied palette');

  m.resetAccent();
  ok(m.accent(0.5) === before, 'resetAccent puts the sheet colour back');
  ok(m.inkInfo().isDefault === true, 'inkInfo reports the default is in force');

  // THE GATE MUST NOT LEAVE ITS COLOUR ON THE DEVICE IT RAN ON (ru_01: the
  // instrument must not change the experiment). setAccent persists by default
  // because a finger-dragged palette should survive a reload; the second
  // argument exists so a test can prove the door opens without writing through
  // it. This asserts the opt-out is real rather than trusting the signature.
  writes.length = 0;
  ok(m.setAccent('9, 9, 9', false) === true, 'setAccent(triple, false) is accepted');
  ok(m.accent(0.5) === 'rgba(9, 9, 9, 0.5)', 'the non-persisting write still changes the colour');
  ok(writes.length === 0,
    `and wrote NOTHING to storage (${writes.length} write(s) recorded)`);
  m.resetAccent(false);
  ok(m.accent(0.5) === before, 'reset(false) restores it');
  ok(writes.length === 0, 'reset(false) wrote nothing either');

  // AND THE DEFAULT DOES WRITE, or the opt-out is opting out of nothing.
  writes.length = 0;
  m.setAccent('9, 9, 9');
  ok(writes.some(w => w[0] === 'set' && w[1] === m.inkInfo().key),
    'the DEFAULT setAccent does persist — the opt-out opts out of something real');
  writes.length = 0;
  m.resetAccent();
  ok(writes.some(w => w[0] === 'remove'),
    'resetAccent clears the stored key rather than storing the base');
  ok(m.accent(0.5) === before, 'the gate leaves the palette exactly as it found it');
}

// ── 5 · THE DOOR HAS A HANDLE ──────────────────────────────────────────────
// de_ink shipped setAccent and nothing called it. That is the same fault as
// queOpsPostLane and ai_mask's ADAPT/M1/RED: a capability reachable from code
// and from no thumb, which reads as done and is not. A palette nobody can
// reach is a palette nobody will use, so the handle is checked, not assumed.
{
  const verb = read('js/debug/ai/ai_ink.js');
  if (ok(verb !== null, 'js/debug/ai/ai_ink.js exists')) {
    ok(/cmd_ink\s*\(/.test(verb), 'ai_ink defines cmd_ink — the console dispatches on cmd_<verb>');
    ok(/\bsetAccent\b/.test(verb), 'ai_ink calls setAccent — it reaches the door, not a copy of it');
    ok(/\bresetAccent\b/.test(verb), 'ai_ink can put the sheet colour back');
    ok(!STALE.test(verb), 'ai_ink carries no pre-alignment accent of its own');

    // A SWATCH THE SHEET DOES NOT AGREE WITH IS A SECOND BASE. `base` is the
    // one swatch that makes a claim about the sheet, so it is the one checked.
    const sw = (verb.match(/base:\s*'([^']+)'/) || [])[1];
    ok(norm(sw) === norm(sheetAccent),
      `the 'base' swatch equals the sheet (${norm(sw)} vs ${norm(sheetAccent)})`);
  }

  const barrel = read('js/debug/de_ai-console.js');
  if (ok(barrel !== null, 'the AI console barrel exists')) {
    ok(/from '\.\/ai\/ai_ink\.js'/.test(barrel), 'the barrel imports ai_ink');
    ok(/\bink\b/.test((barrel.match(/const PARTS = \[[^\]]*\]/) || [''])[0]),
      'ai_ink is assembled into PARTS — an imported part that is not in PARTS is dead');
  }

  const cat = read('js/debug/ai/ai_util.js');
  if (ok(cat !== null, 'the verb catalogue exists')) {
    ok(/name:\s*'ink'/.test(cat), "VERBS carries 'ink' — help must be able to print it");
  }
}

// ── 6 · THE HANDLE TURNS, PROVED BY TURNING IT ─────────────────────────────
// Everything in section 5 is text about text: it proves ai_ink NAMES setAccent.
// A verb that references the door and never reaches it would pass all of it,
// and this gate said so out loud last session rather than pretending otherwise.
// So the verb is RUN, against the smallest stand-in for the console that its
// body actually needs — _say, and nothing else. ru_06 again: a different
// question in a different unit.
//
// THE STAND-IN IS NOT A MOCK OF THE DOOR. cmd_ink is called on a fake `this`,
// but it reaches the REAL de_ink through a real import. If it stopped calling
// setAccent, the colour below would not move.
{
  // ai_ink pulls _f from ai_util, which pulls the Governor, which pulls the
  // config, whose top-level code writes CSS properties. _dom-shim.mjs is the
  // one hand-rolled DOM this repo keeps, precisely so a gate does not roll a
  // seventh. It is imported HERE and not at the top so that every section
  // above still runs against a bare Node with nothing pretending to be a page.
  await import('./_dom-shim.mjs');
  const mod = await import(new URL('../js/debug/ai/ai_ink.js', import.meta.url));
  const m = await import(new URL('../js/debug/de_ink.js', import.meta.url));
  const said = [];
  const box = { _say: (t) => { said.push(String(t)); }, ...mod.ink };

  const start = m.accentRgb();

  said.length = 0;
  box.cmd_ink([]);
  ok(said.length > 0, 'bare `ink` says something');
  ok(said.join('\n').includes(start), 'bare `ink` reports the accent actually in force');
  ok(m.accentRgb() === start, 'and a bare read CHANGES NOTHING');

  box.cmd_ink(['violet']);
  ok(m.accentRgb() !== start, 'a swatch reached the door — the accent moved');
  const violet = m.accentRgb();

  box.cmd_ink(['200', '120', '255']);
  ok(m.accentRgb() === '200, 120, 255', `three numbers reached the door — ${m.accentRgb()}`);
  ok(m.accentRgb() !== violet, 'and it is not still the swatch before it');

  // A CACHE THAT SURVIVES THE VERB IS THE WHOLE FAILURE MODE. accent() is
  // asked AFTER the verb ran, which is the order a frame would ask in.
  ok(m.accent(0.9) === 'rgba(200, 120, 255, 0.9)',
    `the next paint reads the new colour — ${m.accent(0.9)}`);

  said.length = 0;
  box.cmd_ink(['nonsense']);
  ok(m.accentRgb() === '200, 120, 255', 'an unknown swatch changed nothing');
  ok(said.join(' ').toLowerCase().includes('unknown'), 'and said so rather than failing silently');

  said.length = 0;
  box.cmd_ink(['999', '0', '0']);
  ok(m.accentRgb() === '200, 120, 255', 'an out-of-range triple changed nothing');
  ok(said.join(' ').toLowerCase().includes('refused'), 'and named the refusal');

  box.cmd_ink(['reset']);
  ok(m.accentRgb() === m.inkInfo().base, 'reset reached the door too');
  ok(m.inkInfo().isDefault === true, 'the palette is back to the sheet');
  ok(m.accentRgb() === start, 'the gate leaves the palette exactly as it found it');
}

if (note.length) {
  console.log('\n  EXEMPT — named, with the reason. Two of these are RULINGS OWED,');
  console.log('  not leftovers, and they are listed every run until they are made:');
  for (const n of note) console.log(`    · ${n}`);
}

console.log(`\n  ${pass} PASS / ${fail} FAIL`);
console.log('\n  WHAT THIS DOES NOT PROVE: that any of it looks right. It proves the');
console.log('  mirror equals the sheet, that the call sites go through the door, and');
console.log('  that the door opens. No pixel has been rendered. Only the POCO votes.\n');

process.exit(fail ? 1 : 0);
