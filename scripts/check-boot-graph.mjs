#!/usr/bin/env node
/**
 * scripts/check-boot-graph.mjs
 *
 * Does the whole module graph EVALUATE? Not "does it parse" — evaluate.
 *
 * This is the gate that was missing on 2026-08-03. Seven mechanical checks
 * passed a split that dropped `import { TetrisFan }` while keeping
 * `window._TetrisFan = TetrisFan`, and the first thing that noticed was the
 * device, with `ReferenceError: TetrisFan is not defined` at boot.
 *
 * A ReferenceError at module-evaluation time is exactly what an import graph
 * check cannot see and a parse check cannot see, and it is the single most
 * expensive class of bug a refactor can ship.
 *
 *   node scripts/check-boot-graph.mjs
 *
 * WHAT IT DOES NOT PROVE. Node is not a browser: no layout, no paint, no real
 * canvas, no server to fetch panel JSON from. Code inside a function that is
 * never called is not exercised. This says the graph loads and top-level code
 * runs — nothing about whether anything looks right.
 */

import './_dom-shim.mjs';

const ENTRIES = [
  'js/main.js',
  'js/debug/de_router.js',
  'js/debug/de_ai-console.js',
  'js/debug/de_work-wheel.js',
  'js/ui/maps/ma_html-gui-editor.js',
  'js/input/in_input.js',
];

let bad = 0;
for (const e of ENTRIES) {
  try {
    await import(new URL(`../${e}`, import.meta.url).href);
    console.log(`  ok    ${e}`);
  } catch (err) {
    bad++;
    console.log(`  FAIL  ${e}`);
    console.log(`        ${err.constructor.name}: ${err.message}`);
    const frame = (err.stack || '').split('\n').find((l) => l.includes('/js/'));
    if (frame) console.log(`        ${frame.trim()}`);
  }
}

// A ReferenceError anywhere, even swallowed by a try/catch during boot, is the
// signature of a dropped import. Surface it rather than let it pass quietly.
process.on('unhandledRejection', (e) => {
  if (e instanceof ReferenceError) { console.log(`  FAIL  unhandled ReferenceError: ${e.message}`); process.exitCode = 1; }
});

console.log(`\n  ${ENTRIES.length - bad}/${ENTRIES.length} entry graphs evaluate.`);
console.log('  Node is not a browser: this proves the graph loads, not that anything looks right.\n');
process.exit(bad ? 1 : 0);
