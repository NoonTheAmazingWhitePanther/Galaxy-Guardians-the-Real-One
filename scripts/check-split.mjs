#!/usr/bin/env node
/**
 * scripts/check-split.mjs — THE FEED ROW AND THE PROGRESS LINE, PROVEN.
 *
 *   node scripts/check-split.mjs
 *
 * ═══ WHAT THIS CAN AND CANNOT PROVE ═══════════════════════════════════════
 *
 * sp_feed.js is pure — string formatting over arguments, no DOM. sp_view.js
 * is DOM mounting and cannot be gated headlessly for the same reason every
 * *-surface split gate in this repo already draws that line: Node has no
 * layout engine to mount into. What is proven here is that a feed row and a
 * progress line say what they claim to say, and that progress moves as the
 * ledger fills — which is the entire claim behind calling this panel "real
 * time," and the one claim that would be embarrassing to ship unverified.
 */
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const mod = (rel) => pathToFileURL(join(ROOT, rel)).href;

const { feedRow, progressLine } = await import(mod('js/debug/ai/split/sp_feed.js'));

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

// ── 1 · A FEED ROW CARRIES WHAT IT CLAIMS TO ────────────────────────────────
{
  const t = { glyph: '\u2600\ufe0f', title: 'Sun \u2014 does count still cost?' };
  const row = feedRow(t, 312, 4820, 'WORKED');
  claim(row.includes('Sun \u2014 does count still cost?'), 'the row names the test');
  claim(row.includes('312s'), 'the row carries the seconds');
  claim(row.includes('4820B'), 'the row carries the byte cost');
  claim(row.includes('WORKED'), 'the row carries the verdict');
}

// A missing glyph must not produce "undefined" in the row — a template built
// without one (the INPUT section's own tp-touch-coverage has one, but the
// fallback matters for whatever the 86th template turns out to be).
{
  const row = feedRow({ title: 'No glyph' }, 1, 1, 'UNKNOWN');
  claim(!row.includes('undefined'), 'a template with no glyph falls back cleanly, no "undefined" leaks into the row');
}

// ── 2 · PROGRESS MOVES WITH THE LEDGER, NOT WITH THE CLOCK ──────────────────
// THE CLAIM "REAL TIME" ACTUALLY RESTS ON. If progressLine ignored the ledger
// argument and always reported the same count, the panel would look alive
// without being alive — exactly the kind of failure ru_01 and this whole
// session have been naming: an instrument that doesn't move is worse than no
// instrument, because it LOOKS like a reading.
{
  const ids = ['a', 'b', 'c', 'd'];
  const empty = progressLine(ids, {});
  claim(empty.includes('0/4'), `zero marked reads 0/4 (got: "${empty}")`);

  const half = progressLine(ids, { a: 1, b: 1 });
  claim(half.includes('2/4'), `two marked reads 2/4 (got: "${half}")`);
  claim(half !== empty, 'the line actually changes as the ledger fills \u2014 this is the "real time" claim');

  const full = progressLine(ids, { a: 1, b: 1, c: 1, d: 1 });
  claim(full.includes('4/4') && full.includes('100%'), `every id marked reads 4/4, 100% (got: "${full}")`);
}

// ── 3 · NO DIVISION BY ZERO ON AN EMPTY TRACKED LIST ────────────────────────
// tracked() can only be empty if OPS and the template book were both emptied,
// which should never happen — but "should never happen" is exactly the
// condition ru_negative prices as the moment before a NaN ships to a screen.
{
  const line = progressLine([], {});
  claim(Number.isFinite(parseInt(line, 10)) || line.includes('0/0'), `an empty tracked list does not throw or print NaN (got: "${line}")`);
  claim(!line.includes('NaN'), 'no NaN in the empty-list case');
}

// ── report ────────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS \u00b7 ${bad.length} FAIL`);
console.log('  This proves the FORMATTING only. The DOM mount, the toggle,');
console.log('  and whether the pane actually appears on a phone are EYE class.\n');
if (bad.length) process.exit(1);
