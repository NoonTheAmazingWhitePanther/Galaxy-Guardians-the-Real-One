// Every surface that allocates a canvas must report its bytes to AtlasLedger.
//
// GATE INDEPENDENCE (P.6): this asks a DIFFERENT question in a DIFFERENT unit
// than the ledger does. The ledger sums what it is told; this checks whether
// anything allocates without telling it. A ledger cannot audit its own silence
// — an allocator that never calls declare() is invisible to every runtime read
// of the total, and the total would look healthy precisely because the biggest
// claim was missing. That was the state before 1.011: DotAtlas held one canvas
// per body, up to 160MB at the prime goal's load, and no reader knew.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../js/', import.meta.url));
const ok = [], bad = [];
const claim = (c, m) => (c ? ok : bad).push(m);

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (e.endsWith('.js')) out.push(p);
  }
  return out;
}

const files = walk(ROOT);

// EXEMPT, AND EACH FOR A STATED REASON. An exemption list that is not argued
// is a hole; these are surfaces that allocate no persistent backing store.
const EXEMPT = new Map([
  ['core/co_atlas-ledger.js',        'the ledger itself'],
  ['rendering/re_pixel-verse.js',    'one buffer it owns and uploads, never a bake'],
  ['rendering/debug-renderer/dg_util.js', 'makeCanvas helper — callers own the surface'],
  ['debug/de_draw-call-counter.js',  'instrumentation, zero surfaces while disabled'],
]);

// UNCOUNTED, AND SAID OUT LOUD EVERY RUN. These allocate a canvas and do not
// report. They are NOT exempt — nobody has decided whether each is a persistent
// bake or per-frame scratch, and that ruling is Noon's. The list is here so the
// gate can still fail: a NEW allocator, or a wired one regressing, breaks it.
// Shrinking this list is the work. The engine's real total is UNKNOWN until it
// reaches zero, and `AtlasLedger.totalMB` is a floor, never the figure.
const UNCOUNTED = new Set([
  'debug/ai/ai_world.js', 'debug/de_panel-info.js', 'debug/de_panel-snap-guides.js',
  'debug/de_panel-trail.js', 'debug/de_panel.js', 'debug/work-wheel/ww_life.js',
  'debug/work-wheel/ww_render.js', 'rendering/effects/ef_ash-overlay.js',
  'rendering/effects/ef_heat-sparkles.js', 'rendering/effects-module/em_flash.js',
  'rendering/re_sun-bake.js', 'rendering/re_sun.js', 'ui/maps/gui-editor/ge_widgets.js',
  'ui/maps/gui-materializer/gm_widgets.js', 'ui/ui_bake.js', 'ui/ui_selection-focus.js',
  'ui/ui_update-pop.js', 'ui/ui_zoom-enhancer.js',
]);

const ALLOC = /createElement\(\s*['"]canvas['"]\s*\)|new OffscreenCanvas\(/;

let checked = 0, exempt = 0;
for (const f of files) {
  const rel = relative(ROOT, f).replace(/\\/g, '/');
  const src = readFileSync(f, 'utf8');
  if (!ALLOC.test(src)) continue;
  if (EXEMPT.has(rel)) { exempt++; continue; }
  const reports = /AtlasLedger/.test(src);
  if (UNCOUNTED.has(rel)) {
    // A debt item that got wired must LEAVE the list. Silent graduation would
    // let the list outlive the debt and start hiding the next one.
    claim(!reports, `${rel} is on the UNCOUNTED list and still uncounted (wire it, then remove the line)`);
    continue;
  }
  checked++;
  claim(reports, `${rel} allocates a canvas and reports to AtlasLedger`);
}

claim(true, `CENSUS COVERAGE ${checked}/${checked + UNCOUNTED.size} allocators — totalMB is a FLOOR, not the figure`);

claim(checked > 0, 'the allocator scan found something to check at all');

// A DECLARED CEILING MUST BE A DECLARED KNOB. An undeclared key makes
// ManualOverrides.set a silent no-op and isManual permanently false — the
// exact fault screenTargetFps carried for months while reporting AUTO.
const knobs = readFileSync(new URL('../js/core/governor/gv_knobs.js', import.meta.url), 'utf8');
claim(/atlasCeilingMB\s*:/.test(knobs), 'atlasCeilingMB is declared in gv_knobs.js');

// The census must refuse to act. The moment it clamps anything, the number it
// reports stops being an observation of what the engine chose.
const led = readFileSync(new URL('../js/core/co_atlas-ledger.js', import.meta.url), 'utf8');
claim(!/\bManualOverrides\.set\b/.test(led), 'the ledger writes no knob — it reports, it does not act');
claim(/DECLARED/.test(led), 'the readout says the ceiling is declared, not measured');

for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL   (${checked} allocators, ${exempt} exempt)`);
process.exit(bad.length ? 1 : 0);
