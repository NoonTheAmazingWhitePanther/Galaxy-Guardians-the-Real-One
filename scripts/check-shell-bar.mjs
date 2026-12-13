#!/usr/bin/env node
/**
 * scripts/check-shell-bar.mjs — THE CLOSE BUTTON IS NEVER INSIDE THE SCROLLER.
 *
 *   node scripts/check-shell-bar.mjs
 *
 * ═══ WHAT THIS CAN AND CANNOT PROVE ═══════════════════════════════════════
 *
 * Whether .gg-win__barbtns actually SCROLLS on a real phone, and whether that
 * scroll fights the drag-to-move gesture on real touch hardware, is device
 * truth — the standing law, unchanged: only the POCO votes. _dom-shim.mjs has
 * no layout engine and cannot answer either question.
 *
 * What it CAN answer, by actually calling _build() and reading the resulting
 * tree, is the STRUCTURAL claim the CSS fix depends on: that the four-button
 * cluster is grouped under one scrollable container, and that the close
 * button is a sibling of that container rather than a child of it. If a
 * future edit ever appends '\u2715' into barBtns instead of bar, this gate is
 * what would say so — a close button one scroll-swipe away from unreachable
 * is exactly the failure the whole change exists to prevent, and it is
 * precisely the kind of thing that looks fine in a text diff.
 */
import './_dom-shim.mjs';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const mod = (rel) => pathToFileURL(join(ROOT, rel)).href;

const { shell } = await import(mod('js/debug/ai/ai_shell.js'));

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

/* → check-shell-bar.md#stub
 * shell IS ONE PART, CALLED HERE OUTSIDE THE ASSEMBLED AiConsole. `_build()`
 * calls `this._say(...)` un-optional-chained for the boot greeting, further
 * down than anything this gate reads — everything ABOVE that call in
 * `_build()` (the bar, barBtns, close, tools) has already run and is already
 * inspectable by the time `_say` would be reached. Stubbed rather than
 * skipped so `_build()` runs to completion exactly as it does for real, with
 * no early return this gate had to invent. */
shell._say = () => {};
shell._build();
const bar = shell._root.children.find((c) => c.className === 'gg-win__bar');
claim(!!bar, '_build() produces a .gg-win__bar');

const barBtns = bar?.children.find((c) => c.className === 'gg-win__barbtns');
claim(!!barBtns, 'the bar contains a .gg-win__barbtns cluster');

const clusterLabels = (barBtns?.children || []).map((c) => c.textContent);
claim(clusterLabels.includes('\u2192 CLAUDE') && clusterLabels.includes('MORE') &&
      clusterLabels.includes('HISTORY') && clusterLabels.includes('TODO'),
  `the scrollable cluster holds all four grouped buttons (got: ${clusterLabels.join(', ')})`);

// ── THE CLAIM THAT MATTERS ──────────────────────────────────────────────────
claim(!clusterLabels.includes('\u2715'),
  'close is NOT inside the scrollable cluster \u2014 it must never be a swipe away from unreachable');

const closeInBar = bar?.children.find((c) => c.textContent === '\u2715');
claim(!!closeInBar, 'close IS a direct child of the bar, outside the scroller, always present');

// Close must be the LAST bar child — appended after the cluster, so in a
// left-to-right layout it sits at the far end regardless of how the cluster's
// own content scrolls underneath it.
//
// A FIRST VERSION OF THIS CLAIM WAS ITSELF WRONG, NOT THE CODE. It mapped
// each child to `c.className || c.textContent`, which prefers className for
// every element — including the close button, whose className is
// 'gg-win__btn', not '\u2715'. The claim could never have matched anything and
// would have failed even against a correct implementation. Mapped to
// textContent alone, which is what actually distinguishes the close button
// from barBtns (barBtns has no textContent of its own).
const order = bar?.children.map((c) => c.textContent || `[${c.className}]`);
const last = bar?.children[bar.children.length - 1];
claim(last && last.textContent === '\u2715',
  `close is the last child of the bar, so it never sits behind scrolling content (order: ${order?.join(' | ')})`);

// ── REGRESSION: THE SPLIT/LEGEND BUTTONS STAY IN .gg-win__tools, NOT HERE ──
// A different row entirely (check-split.md, check-legend.md). This gate would
// also catch someone moving them into the bar cluster by mistake, which would
// make an already-crowded scroller worse for no reason tied to this fix.
const tools = shell._root.children.find((c) => c.className === 'gg-win__tools');
const toolLabels = (tools?.children || []).map((c) => c.textContent);
claim(toolLabels.includes('LEGEND') && toolLabels.includes('SPLIT'),
  'LEGEND and SPLIT remain in .gg-win__tools, untouched by this change');

for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS \u00b7 ${bad.length} FAIL`);
console.log('  This proves the STRUCTURE only. Real scrolling and any conflict');
console.log('  with drag-to-move are device truth \u2014 only the POCO votes.\n');
if (bad.length) process.exit(1);
