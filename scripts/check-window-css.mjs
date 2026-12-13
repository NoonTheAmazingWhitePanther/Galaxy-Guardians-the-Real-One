// check-window-css.mjs — a palette declared in two places is two palettes.
//
// The Dark Window moved seventeen windows' worth of colour out of JS literals
// and into css/base/01b_window.css. That move creates exactly two new ways to
// be wrong, and this gate is about both.
//
// THE FIRST is a class that does not exist. An inline style that is wrong is
// visibly wrong; a className with a typo produces an UNSTYLED element, which
// on a dark page frequently means an INVISIBLE one. Nothing throws. So every
// gg-win class a consumer names must be found in the sheet.
//
// THE SECOND is the mirror. fp_paint.js draws to a 2D context and cannot read
// a custom property at paint time, so its INK table holds COPIES of the token
// numbers. A copy nobody checks drifts, and this one already had: the console
// was rgb(127,216,255) and the Piano rgb(130,210,255), three units apart on
// two channels, for long enough that nobody could say which was intended.
//
// WHAT THIS DOES NOT CLAIM. It does not prove the window renders, and it does
// not prove the palette is good. It proves the numbers agree. The POCO is the
// only thing that votes on whether the result looks right on a real screen.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHEET = 'css/base/01b_window.css';
const ORDER = 'css/_order.txt';
const MIRROR = 'js/debug/fps-piano/fp_paint.js';

// Consumers of the Dark Window. Wave one was the AI Console; wave two adds the
// Check List. The Piano's chrome is canvas and joins as a mirror, not a
// consumer — it is checked in section 5 instead.
const CONSUMERS = [
  'js/debug/ai/ai_shell.js',
  'js/debug/de_check-list.js',
  'js/debug/ai/share/sh_confirm.js',
  'js/debug/ai/share/sh_paste.js',
  'js/debug/ai/ai_profile.js',
  'js/debug/ai/carry/cy_panel.js',
  'js/debug/ai/carry/cy_import.js',
  'js/debug/ai/history/hs_panel.js',
  'js/debug/ai/ai_templates.js',
  'js/ui/ui_webview-warn.js',
  'js/ui/ui_session-clock.js',
];

let pass = 0, fail = 0;
const note = [];

function ok(cond, label) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}`); }
  return cond;
}

function read(rel) {
  const p = join(ROOT, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : null;
}

console.log('\ncheck-window-css — the Dark Window, held to one set of numbers\n');

// ── 1 · the sheet exists and is in the cascade ──────────────────────────────
const sheet = read(SHEET);
if (!ok(sheet !== null, `${SHEET} exists`)) {
  console.log('\n  the sheet is missing — nothing else can be checked.\n');
  process.exit(1);
}

const order = read(ORDER) || '';
ok(order.includes('base/01b_window.css'),
  '_order.txt names the sheet — a part not in the cascade is not in styles.css');

const built = read('styles.css') || '';
ok(built.includes('.gg-win {'),
  'styles.css carries .gg-win — the build ran after the part was added');

// ── 2 · the tokens are declared, once each ─────────────────────────────────
const TOKENS = [
  '--win-accent-rgb', '--win-body-rgb', '--win-well-rgb',
  '--win-bg', '--win-edge', '--win-accent-ink', '--win-text',
  '--win-radius', '--win-shadow', '--win-mono',
];
for (const t of TOKENS) {
  const n = (sheet.match(new RegExp(`^\\s*${t}\\s*:`, 'gm')) || []).length;
  ok(n === 1, `${t} is declared exactly once (found ${n})`);
}

// ── 3 · every class a consumer names exists in the sheet ───────────────────
const declared = new Set(
  [...sheet.matchAll(/\.(gg-win[A-Za-z0-9_-]*)/g)].map(m => m[1])
);
ok(declared.size > 0, `the sheet declares gg-win classes (${declared.size})`);

for (const rel of CONSUMERS) {
  const src = read(rel);
  if (!ok(src !== null, `${rel} exists`)) continue;

  const used = new Set();
  for (const m of src.matchAll(/['"`]([^'"`]*gg-win[^'"`]*)['"`]/g)) {
    for (const tok of m[1].split(/\s+/)) if (tok.startsWith('gg-win')) used.add(tok);
  }
  ok(used.size > 0, `${rel} names gg-win classes (${used.size})`);

  for (const c of [...used].sort()) {
    ok(declared.has(c), `${rel}: .${c} is declared in the sheet`);
  }
}

// ── 4 · no consumer keeps a palette literal ────────────────────────────────
// The point of the move. A window that still hard-codes a colour has not
// moved, it has merely gained a stylesheet it ignores.
const BANNED = [
  [/rgba?\(\s*127\s*,\s*216\s*,\s*255/i, 'the accent, spelled out'],
  [/rgba?\(\s*10\s*,\s*16\s*,\s*26/i, 'a well background'],
  [/#7fd8ff/i, 'the accent ink'],
  [/linear-gradient/i, 'a gradient'],
  [/border-radius\s*:/i, 'a radius'],
  [/box-shadow\s*:/i, 'a shadow'],
];
for (const rel of CONSUMERS) {
  const src = read(rel) || '';
  for (const [re, what] of BANNED) {
    ok(!re.test(src), `${rel} keeps no literal: ${what}`);
  }
}

// ── 6 · the sheet-shipping consumers ───────────────────────────────────────
// ConsoleView is a consumer of a different KIND. It does not write cssText on
// an element; it ships a stylesheet part, injected synchronously so the glass
// never flashes unstyled. Section 4's ban would be nonsense against it — a
// stylesheet is ALLOWED a gradient, a radius and a shadow; that is what a
// stylesheet is for. What it is not allowed is a palette number, because a
// number here is the same drift in a different file.
//
// GLASS IS NOT DARK, AND THIS DOES NOT PRETEND IT IS. ConsoleView keeps its
// backdrop-filter and its own whites. Only the accent and the amber are
// claimed, because only those had a token to disagree with.
// A sheet consumer declares which tokens it CLAIMS. Requiring every file to
// read every token would be a lie in the other direction: the menubar has no
// amber of the sheet's kind, and asserting it did would make the gate wrong.
const SHEET_CONSUMERS = [
  { rel: 'css/widgets/console-view.css', claims: ['--win-accent-rgb', '--win-warn-ink', '--win-warn-rgb'] },
  { rel: 'css/widgets/menubar.css',      claims: ['--win-accent-rgb', '--win-accent-ink', '--win-bg', '--win-warn-rgb'] },
];
const PALETTE_LITERALS = [
  [/rgba?\(\s*130\s*,\s*210\s*,\s*255/i, 'the pre-alignment accent 130,210,255'],
  [/rgba?\(\s*127\s*,\s*216\s*,\s*255/i, 'the accent, spelled out'],
  [/#7fd8ff/i, 'the accent ink'],
  [/#ffd77f/i, 'the warn ink'],
  [/rgba?\(\s*255\s*,\s*215\s*,\s*127/i, 'the warn triplet'],
];
for (const { rel, claims } of SHEET_CONSUMERS) {
  const src = read(rel);
  if (!ok(src !== null, `${rel} exists`)) continue;
  for (const [re, what] of PALETTE_LITERALS) {
    ok(!re.test(src), `${rel} keeps no literal: ${what}`);
  }
  for (const t of claims) {
    ok(src.includes(`var(${t})`), `${rel} reads ${t}`);
    const n = (sheet.match(new RegExp(`^\\s*${t}\\s*:`, 'gm')) || []).length;
    ok(n === 1, `${t} is declared exactly once in the sheet (found ${n})`);
  }
}

// ── 7 · the lifted consumers ───────────────────────────────────────────────
// mb_mount and mb_fill used to build their appearance as cssText. They now
// set a className and nothing else. The test is not that they name a gg-win
// class — they do not, the menubar has its own gg-mb vocabulary — it is that
// they carry NO colour at all. A module with one colour left in it is a
// module that will grow a second.
//
// ONE EXCLUSION, AND IT IS NOT A LOOPHOLE. mb_mount SHIPS the injected sheet
// as a template literal — that is the whole injection design, kept synchronous
// so the bar never flashes unstyled. Those bytes are colour and are meant to
// be. They are excluded here and proved elsewhere: check-css-extracted holds
// the literal equal to css/widgets/menubar.css, and section 6 holds that file
// to the palette. Nothing goes unchecked; it is checked in the right place.
//
// WAVE THREE adds the two menubar sub-pages and ConsoleView's tab strip. The
// bind picker and the hotkeys page were the last two cssText builders in the
// menubar; the tab strip was the last in ConsoleView. cv_sync is here because
// it was the OTHER half of the tab strip's colour — it assigned two style
// properties per tab on every page change, which is styling by another route
// and would have passed a cssText-only test.
const LIFTED = [
  { rel: 'js/ui/maps/menubar/mb_mount.js', ships: true },
  { rel: 'js/ui/maps/menubar/mb_fill.js' },
  { rel: 'js/ui/maps/menubar/mb_bind.js' },
  { rel: 'js/ui/maps/menubar/mb_hotkeys.js' },
  { rel: 'js/debug/console-view/cv_shell.js' },
  { rel: 'js/debug/console-view/cv_sync.js' },
  { rel: 'js/debug/ai/history/hs_panel.js' },
  { rel: 'js/debug/ai/ai_templates.js' },
  { rel: 'js/ui/ui_webview-warn.js' },
  { rel: 'js/ui/ui_session-clock.js' },
];

// THE ALERT'S OWN PALETTE, DECLARED. It is deliberately not the blue window,
// so it gets its own tokens rather than an exemption. Checked here because a
// second warning would otherwise invent a second brown, which is the exact
// thing the sheet was built to stop.
for (const t of ['--win-alert-bg', '--win-alert-edge', '--win-alert-ink',
                 '--win-alert-on', '--win-alert-text',
                 '--win-rest-bg', '--win-rest-edge', '--win-rest-ink',
                 '--win-rest-text']) {
  const n = (sheet.match(new RegExp(`^\\s*${t}\\s*:`, 'gm')) || []).length;
  ok(n === 1, `${t} is declared exactly once (found ${n})`);
}
for (const { rel, ships } of LIFTED) {
  let src = read(rel);
  if (!ok(src !== null, `${rel} exists`)) continue;
  if (ships) {
    const before = src.length;
    src = src.replace(/s\.textContent\s*=\s*`[\s\S]*?`;/, 's.textContent=SHEET;');
    ok(src.length < before, `${rel}: the injected sheet was found and excluded`);
  }
  // COMMENTS ARE NOT STYLING. A module that says WHY its colour table was
  // removed has to be able to name the colours it removed — hs_panel's header
  // quotes #ffb4a8 precisely so the next reader knows which drift was ruled
  // on. Scanning prose would punish the file for explaining itself, so the
  // comments come out before the literals are counted. Code only.
  src = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  ok(!/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/.test(src), `${rel} carries no rgb literal`);
  // AN HTML ENTITY IS NOT A COLOUR. `&#8250;` matched the hex shape and named
  // cv_shell for a chevron. The lookbehind is the fix; without it every module
  // that spells a glyph as an entity is a false red.
  ok(!/(?<!&)#[0-9a-f]{3,8}\b/i.test(src), `${rel} carries no hex literal`);
  ok(!/style\.cssText/.test(src), `${rel} writes no cssText`);
}

// ── 7b · the widget vocabularies ───────────────────────────────────────────
// Section 3 holds gg-win names against 01b_window.css. The menubar and the
// console have their OWN vocabularies in css/widgets/, and the same failure is
// available there: a className with a typo produces an unstyled element, which
// on a dark page frequently means an invisible one. Nothing throws. So every
// gg-mb- name a menubar module writes must exist in menubar.css.
//
// ConsoleView's tab strip is checked by its two names rather than by prefix —
// .tabbar and .ctab predate the gg- convention and renaming them is a separate
// change with its own blast radius, so the gate names them instead of
// pretending a prefix rule already covers them.
const VOCAB = [
  { sheet: 'css/widgets/menubar.css', prefix: 'gg-mb-',
    js: ['js/ui/maps/menubar/mb_mount.js', 'js/ui/maps/menubar/mb_fill.js',
         'js/ui/maps/menubar/mb_bind.js', 'js/ui/maps/menubar/mb_hotkeys.js'] },
];
for (const v of VOCAB) {
  const sheetSrc = read(v.sheet);
  if (!ok(sheetSrc !== null, `${v.sheet} exists`)) continue;
  const have = new Set([...sheetSrc.matchAll(/\.([a-z0-9-]+)/gi)].map((m) => m[1]));
  for (const rel of v.js) {
    const src = read(rel);
    if (!ok(src !== null, `${rel} exists`)) continue;
    // EVERY STRING, MINUS THE IDS. Restricting the scan to `className = '...'`
    // looked tidier and was worse: modifiers arrive by concatenation and as
    // function arguments, so a narrow scan silently stopped checking seven
    // names. The wide scan is kept and the one real false positive — the
    // <style id="gg-mb-css"> mb_mount injects — is subtracted by name, because
    // an id is not a class and the gate must not confuse the two.
    const ids = new Set();
    for (const m of src.matchAll(/(?:\.id\s*=\s*|getElementById\(|id="|id=')['"`]?([a-z0-9-]+)/gi)) {
      ids.add(m[1]);
    }
    const used = new Set();
    for (const m of src.matchAll(/['"`]([^'"`]*)['"`]/g)) {
      for (const tok of m[1].split(/\s+/)) {
        if (tok.startsWith(v.prefix) && !ids.has(tok)) used.add(tok);
      }
    }
    ok(used.size > 0, `${rel} names ${v.prefix} classes (${used.size})`);
    for (const c of [...used].sort()) {
      ok(have.has(c), `${rel}: .${c} is declared in ${v.sheet}`);
    }
  }
}
{
  const cvSheet = read('css/widgets/console-view.css') || '';
  for (const c of ['tabbar', 'ctab', 'ctab.on']) {
    ok(cvSheet.includes(`.${c}`), `console-view.css declares .${c} — the tab strip's own vocabulary`);
  }
  const shell = read('js/debug/console-view/cv_shell.js') || '';
  const sync = read('js/debug/console-view/cv_sync.js') || '';
  ok(/'tabbar'/.test(shell) && /'ctab'/.test(shell),
    'cv_shell names .tabbar and .ctab and nothing else about them');
  ok(/classList\.toggle\('on'/.test(sync),
    'cv_sync toggles the state class rather than assigning colour');
}

// A TOKEN A CONSUMER READS AND THE SHEET DOES NOT DECLARE IS AN INVISIBLE
// ELEMENT, exactly like the missing class in section 3 — var() with no value
// falls back to nothing.
for (const t of ['--win-warn-rgb', '--win-warn-ink']) {
  const n = (sheet.match(new RegExp(`^\\s*${t}\\s*:`, 'gm')) || []).length;
  ok(n === 1, `${t} is declared exactly once (found ${n})`);
}

// ── 5 · the canvas mirror agrees with the sheet ────────────────────────────
const mirror = read(MIRROR);
if (ok(mirror !== null, `${MIRROR} exists`)) {
  const tok = (name) => {
    const m = sheet.match(new RegExp(`${name}\\s*:\\s*([^;]+);`));
    return m ? m[1].trim().replace(/\s+/g, '') : null;
  };
  const accent = tok('--win-accent-rgb');
  const body = tok('--win-body-rgb');
  ok(accent !== null && body !== null, 'the sheet publishes accent and body triplets');

  const inkBlock = (mirror.match(/export const INK = \{[\s\S]*?\};/) || [''])[0];
  ok(inkBlock.length > 0, 'INK is a readable literal table');

  const triplets = new Set(
    [...inkBlock.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g)]
      .map(m => `${m[1]},${m[2]},${m[3]}`)
  );

  ok(triplets.has(accent), `INK uses the sheet's accent ${accent}`);
  ok(!triplets.has('130,210,255'), 'INK no longer carries the pre-alignment accent 130,210,255');
  ok(triplets.has(body), `INK uses the sheet's body ${body}`);
  ok(!triplets.has('8,12,18'), 'INK no longer carries the pre-alignment body 8,12,18');

  // HONEST REMAINDER. The Piano's other colours are canvas-only and have no
  // token yet. They are NOT failures — they are unaligned, and saying so is
  // the difference between a gate and a decoration.
  const aligned = new Set([accent, body]);
  for (const t of [...triplets].sort()) {
    if (!aligned.has(t)) note.push(`rgb(${t}) in INK has no token in the sheet`);
  }
}

// ── 5b · THE MIRROR IS THE FOLDER, NOT THE TABLE ───────────────────────────
// Section 5 read the INK block and nothing else, and reported the drift gone
// while fp_piano.js painted the window's own frame with rgba(130,210,255,0.70)
// one file over, plus three more in fp_doc.js. Green, and wrong, since 1.018.
//
// ru_06: the check must not share the bug. Asking the table whether the table
// is clean is the same question twice. This asks the FOLDER, in a different
// unit — every file that draws, not one export — and it is the question that
// would have caught it.
//
// A COLOUR OUTSIDE INK IS A FINDING EVEN WHEN IT IS NOT THE STALE ACCENT. A
// literal in a drawing file is a colour with no name and no mirror, so the two
// are separated: the stale accent FAILS, anything else is listed. Deciding
// they are all failures would fail the file for its greens and reds on the day
// this ran, and a gate that must be ignored is a gate that will be.
const PIANO_DIR = 'js/debug/fps-piano';
const PIANO_FILES = [
  'fp_actions.js', 'fp_board.js', 'fp_const.js', 'fp_doc.js', 'fp_header.js',
  'fp_input.js', 'fp_layout.js', 'fp_paint.js', 'fp_piano.js', 'fp_rects.js',
  'fp_screen.js', 'fp_state.js', 'fp_stats.js', 'fp_temporal.js',
];
{
  let strays = 0;
  for (const f of PIANO_FILES) {
    let src = read(`${PIANO_DIR}/${f}`);
    if (!ok(src !== null, `${PIANO_DIR}/${f} exists`)) continue;
    // Prose that NAMES a drift is not the drift. fp_paint's header quotes
    // 130,210,255 to say what was removed; punishing it for explaining itself
    // is how a gate teaches people to stop writing the explanation.
    src = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    // The INK table is the one place a literal BELONGS.
    const outside = src.replace(/export const INK = \{[\s\S]*?\};/, '');
    ok(!/130\s*,\s*210\s*,\s*255/.test(outside),
      `${f} carries no pre-alignment accent outside INK`);
    for (const m of outside.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g)) {
      strays++;
      note.push(`rgb(${m[1]},${m[2]},${m[3]}) is painted in ${f}, outside INK`);
    }
    for (const m of outside.matchAll(/(?<!&)#[0-9a-f]{3,8}\b/gi)) {
      strays++;
      note.push(`${m[0]} is painted in ${f}, outside INK`);
    }
  }
  ok(true, `the piano folder was read whole — ${PIANO_FILES.length} files, ${strays} colour(s) outside INK`);
}

// ── verdict ────────────────────────────────────────────────────────────────
if (note.length) {
  console.log('\n  UNALIGNED — canvas-only colours with no token yet. Not failures;');
  console.log('  they become failures the day someone claims one palette:');
  for (const n of note) console.log(`    · ${n}`);
}

console.log(`\n  ${pass} PASS / ${fail} FAIL`);
console.log('\n  WHAT THIS DOES NOT PROVE: that the window renders, that the');
console.log('  colours are right, or that a phone can read them. Node compares');
console.log('  numbers. Only the POCO votes on a screen.\n');

process.exit(fail ? 1 : 0);
