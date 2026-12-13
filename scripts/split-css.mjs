#!/usr/bin/env node
// @role: THE CSS MOVE, run once — cuts styles.css into css/ by exact line ranges and writes the order file the identity gate reads back. It REWRITES NOTHING: every byte of every rule lands in a part unchanged, and scripts/check-css-identity.mjs proves it

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const SRC  = join(ROOT, 'styles.css');
const OUT  = join(ROOT, 'css');

// THE STAMP IS DELIMITED SO THE GATE CAN REMOVE EXACTLY IT. Three lines, a
// fixed opener and a fixed closer, and nothing else may sit between them. The
// identity check strips this block and only this block, so a stamp can never
// become a place someone quietly edits a rule.
const OPEN  = '/* @gg-stamp';
const CLOSE = '@gg-stamp */';

const PROJECT = 'SuperHorsePirate';

// → the cut list. Line numbers are 1-indexed and INCLUSIVE, and every line of
// styles.css appears in exactly one part. A gap or an overlap is caught by the
// identity gate, not by review.
const CUTS = [
  ['base/01_theme-vars.css',          1,  28],
  ['base/02_reset-canvas.css',       29,  44],
  ['bars/03_shared-bar.css',         45,  88],
  ['bars/04_bar-position.css',       89, 111],
  ['bars/05_interactive.css',       112, 127],
  ['bars/05b_speed-bar.css',        128, 145],
  ['bars/05c_zoom-bar.css',         146, 161],
  ['grid/06a_pan-pad.css',          162, 164],
  ['grid/06b_gui-grid.css',         165, 236],
  ['buttons/06c_satellites.css',    237, 244],
  ['buttons/06d_console-slider.css',245, 257],
  ['buttons/06e_sfill.css',         258, 273],
  ['buttons/06f_selection-btn.css', 274, 306],
  ['buttons/06g_aims-btn.css',      307, 330],
  ['buttons/06h_longpress.css',     331, 347],
  ['buttons/06i_painting-btn.css',  348, 382],
  ['buttons/06j_info-mode.css',     383, 416],
  ['buttons/06k_sat-note.css',      417, 431],
  ['panels/07_config-modal.css',    432, 446],
  ['panels/08_overlay.css',         447, 600],
  ['responsive/09_fallbacks.css',   601, 613],
  ['responsive/11_speed-zoom.css',  614, 635],
  ['panels/12_debug-tabs.css',      636, 669],
  ['buttons/13_button-feedback.css',670,   0],   // 0 = to end of file
];

// EMPTY BY DESIGN, AND STAMPED SO IT IS OBVIOUSLY EMPTY ON PURPOSE. A folder
// with nothing in it does not survive a zip; a stub that says when it was made
// and what it is for does. These are the homes the move declares and has not
// filled — not a backlog, a shape.
const EMPTY = [
  ['widgets/_widgets.css',    'the ten injected blocks land here at rewire — see check-css-extracted'],
  ['fonts/_fonts.css',        'type faces and @font-face — nothing declared yet'],
  ['icons/_icons.css',        'icon glyph rules — nothing declared yet'],
  ['ideas/_ideas.css',        'tried and not shipped. Nothing is deleted (ru_03) — it rests here'],
  ['statistics/_stats.css',   'the StatsLab surface, when it stops being canvas-only'],
];

const date = new Date().toISOString().slice(0, 10);
const stamp = (what) =>
  `${OPEN}\n   ${PROJECT} · generated ${date} · ${what}\n${CLOSE}\n`;

function write(rel, body, what) {
  const p = join(OUT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, stamp(what) + body);
  return rel;
}

if (!existsSync(SRC)) { console.error('no styles.css at repo root'); process.exit(1); }

const lines = readFileSync(SRC, 'utf8').split('\n');
const order = [];
const seen = new Array(lines.length).fill(0);

for (const [rel, a, b] of CUTS) {
  const end = b === 0 ? lines.length : b;
  if (a < 1 || end > lines.length || end < a) {
    console.error(`bad range for ${rel}: ${a}..${end} of ${lines.length}`);
    process.exit(1);
  }
  for (let i = a; i <= end; i++) seen[i - 1]++;
  // The final part carries the file's trailing newline; every other part is
  // joined back with one. Getting this wrong is exactly what the gate catches.
  const body = lines.slice(a - 1, end).join('\n') + (end === lines.length ? '' : '\n');
  write(rel, body, `styles.css lines ${a}-${end}`);
  order.push(rel);
}

const gaps = seen.reduce((n, c) => n + (c === 0 ? 1 : 0), 0);
const dups = seen.reduce((n, c) => n + (c > 1 ? 1 : 0), 0);
if (gaps || dups) {
  console.error(`CUT LIST IS NOT A PARTITION — ${gaps} uncovered lines, ${dups} covered twice`);
  process.exit(1);
}

for (const [rel, what] of EMPTY) write(rel, '', what);

// THE ORDER FILE IS THE ONLY AUTHORITY ON CONCATENATION. Alphabetical order
// would put buttons/ before base/ and cascade is order-dependent, so the
// sequence is written down rather than derived from the filesystem.
writeFileSync(join(OUT, '_order.txt'),
  `# ${PROJECT} · generated ${date}\n` +
  `# THE CASCADE ORDER. check-css-identity.mjs joins these, strips each\n` +
  `# @gg-stamp block, and requires the result to equal styles.css byte for byte.\n` +
  order.map(r => r).join('\n') + '\n');

console.log(`css/ written — ${order.length} parts, ${EMPTY.length} stubs, ${lines.length} lines partitioned`);
