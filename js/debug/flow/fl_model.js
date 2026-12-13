// → fl_model.md#file
// @role: THE GRAPH, AS DATA — boxes from THE ANCHOR, routes from ORDER and NEST,
// numbers from MsProbe. Nothing here records anything. This is the whole reason
// the graph is allowed to exist: ru_01 says the instrument must not change the
// experiment, and a graph that needed its own recording would have been a second
// instrument measuring the first one. Every fact it draws was already being kept.
//
// ONE IMPORT. MsProbe is read, never written — not `enabled`, not `reset`, not
// `record`. If this file ever needs to touch the probe's write side, the graph
// has stopped being a reading and has become an experiment, and it must be
// argued again from ru_01 before it ships.

import { MsProbe } from '../../core/co_ms-probe.js';

// → fl_model.md#order
// THE FRAME, IN THE ORDER THE FRAME TAKES IT. Thirty-four steps, read out of
// mn_loop.js by hand and held there by scripts/check-flow-graph.mjs.
//
// WHY A HAND TABLE AND NOT A PARSE. THE ANCHOR is already a hand table gated by
// check-anchors.mjs, and that precedent is the whole argument: a table a gate
// watches is a claim that can fail loudly. A table derived from the loop at
// runtime cannot drift — and cannot be wrong in a way anyone notices, because
// it would agree with the loop even when the loop is wrong. R.7 is open on this.
//
// `gated` IS THE FIELD, AND THE GATE HAD TO TELL ME WHAT BELONGS IN IT. I wrote
// this table marking only Gate.pass steps as conditional. check-flow-graph then
// read the loop's brace structure and reported eleven more: the entire draw
// block sits behind `if (_drawNow && GuiGovernor.shouldRenderCanvas())`, so
// EVERY RENDER STEP IS CONDITIONAL. On a skipped frame the frame does not go
// there at all.
//
// That is not a detail. It means the render lane's per-frame cost is its avg
// times its frequency, and a graph that assumed one draw per frame would have
// overstated render on exactly the low-rate runs this project cares about most.
//
// `gated` is not decoration and it is the field this graph would be most
// dangerous without. A step behind Gate.pass that did not run this frame has NO
// SAMPLE. Drawn as a box reading 0.00 ms it would say "free", when the truth is
// "absent" — and free and absent are the two things a bottleneck hunt must never
// confuse. The painter draws these as a bypassed route, never as a cheap box.
export const ORDER = [
  { label: 'frame.resScale',         gated: false },
  { label: 'frame.opsLedger',        gated: false },
  { label: 'frame.resetAll',         gated: false },
  { label: 'queops.tick',            gated: false },
  { label: 'frame.governors',        gated: false },
  { label: 'physics.gravField',      gated: true  },
  // → fl_model.md#catchup
  // THE CATCH-UP RUN. mn_loop calls physicsTick() and the probes live in
  // mn_step.js, so these three are in the loop's frame without being in the
  // loop's file. A frame graph that omitted them would have omitted PHYSICS,
  // which on a soft-body engine is not a gap, it is the subject.
  //
  // `multi` is the flag that keeps the arithmetic honest: these run more than
  // once per frame and `avg` is per CALL. See #perframe.
  { label: 'physics.snapshot',       gated: false, multi: true },
  { label: 'physics.tick',           gated: false, multi: true },
  { label: 'physics.noonTitan',      gated: true,  multi: true },
  { label: 'cache.topUp',            gated: true  },
  { label: 'dormancy.tick',          gated: true  },
  { label: 'frame.camera',           gated: false },
  { label: 'frame.input',            gated: false },
  { label: 'frame.selection',        gated: false },
  { label: 'frame.selectionExtras',  gated: false },
  { label: 'frame.selectionSync',    gated: false },
  { label: 'debug.updateData',       gated: false },
  { label: 'render.cycleMeter',      gated: true  },
  { label: 'render.drawAll',         gated: true  },
  { label: 'render.charge',          gated: true  },
  { label: 'render.mapOverlays',     gated: true  },
  { label: 'render.zoomEnhancer',    gated: true  },
  { label: 'render.noonTitan',       gated: true  },
  { label: 'render.selectionFocus',  gated: true  },
  { label: 'debug.panels',           gated: true  },
  { label: 'render.workWheel',       gated: true  },
  { label: 'render.pianoPort',       gated: true  },
  // THE GRAPH ITSELF. It is in ORDER because the loop calls it, and for no
  // softer reason: a step the loop takes that ORDER omits is a route the
  // picture does not draw, which is the one failure this table exists to make
  // impossible. That it happens to be the painter of the picture changes
  // nothing about whether it belongs in the list.
  { label: 'debug.flowGraph',        gated: true  },
  { label: 'render.satellites',      gated: true  },
  { label: 'render.selection',       gated: true  },
  { label: 'render.aims',            gated: true  },
  { label: 'render.domPaint',        gated: true  },
  { label: 'anim.tick',              gated: false },
  { label: 'queops.post',            gated: false },
  { label: 'frame.exportSample',     gated: false },
];

export const ORDER_LABELS = ORDER.map(s => s.label);

// → fl_model.md#lanes
// FOUR LANES, AND THE LANE IS THE FIRST DOT. Not a fifth table: `render.drawAll`
// is in the render lane because it is spelled that way, and a label that arrives
// with a first segment nobody planned for lands in `other` and is drawn, rather
// than being silently dropped. A graph that hides what it does not recognise is
// how a bottleneck stays hidden.
export const LANES = [
  { id: 'frame',   title: 'FRAME',   tint: '#7fd8ff' },
  { id: 'physics', title: 'PHYSICS', tint: '#a8ff9f' },
  { id: 'render',  title: 'RENDER',  tint: '#ffd77f' },
  { id: 'debug',   title: 'DEBUG',   tint: '#ff9fd8' },
  { id: 'other',   title: 'OTHER',   tint: '#c0c8d8' },
];

const LANE_IDS = new Set(LANES.map(l => l.id));
export const laneOf = (label) => {
  const head = String(label).split('.')[0];
  if (head === 'queops' || head === 'anim' || head === 'cache' || head === 'dormancy') return 'frame';
  if (head === 'dotatlas') return 'render';
  return LANE_IDS.has(head) ? head : 'other';
};

// → fl_model.md#address
// THE BOX'S SECOND LINE. THE ANCHOR stores `file.js@function`; the box shows the
// function and keeps the file for the tooltip. A box with no address is drawn
// with its address struck through rather than blank — an unanchored label is a
// real finding (MsProbe.unanchoredCount() exists precisely to count them) and
// blanking it would turn a finding into whitespace.
export function addressOf(label) {
  let a = null;
  try { a = MsProbe.anchor(label); } catch (_) { a = null; }
  if (!a) return { file: null, fn: null, known: false };
  const at = String(a).indexOf('@');
  return at < 0
    ? { file: a, fn: null, known: true }
    : { file: a.slice(0, at), fn: a.slice(at + 1), known: true };
}

// → fl_model.md#children
// CONTAINMENT, NOT SEQUENCE. `render.accumulate` nests inside `render.drawAll`
// and its milliseconds are ALREADY COUNTED INSIDE its parent's. This is the one
// arithmetic trap in the whole graph: sum every label and you get a total larger
// than the frame, then chase a bottleneck that is being counted twice.
//
// So children are drawn INSIDE their parent's box and are never added to the
// lane total. `budget()` below sums ORDER only — top-level steps, each measured
// once by the loop itself.
export function childrenOf(label, map) {
  const out = [];
  for (const key of Object.keys(map)) {
    if (key === label) continue;
    let parent = null;
    try { parent = MsProbe.NEST_EXACT?.[key] || null; } catch (_) { parent = null; }
    if (parent === label) { out.push(key); continue; }
    if (!parent && key.startsWith(label + '.')) out.push(key);
  }
  return out.sort();
}

// → fl_model.md#snapshot
// ONE READ OF THE PROBE PER SNAPSHOT, AND THE PAINTER TAKES ONE SNAPSHOT PER
// REPAINT — not one per frame. allAsMap() walks every label and calls stats()
// on each, which is cheap once and is not cheap sixty times a second next to a
// draw. The painter's repaint rate is the throttle and it is FLOW_HZ, in fl_port.
//
// `budgetMs` comes from the caller, not from a knob read here. This module does
// not know what the screen is targeting and must not learn: reading a knob would
// give it a second opinion about the frame's size, and the loop already has one.
// → fl_model.md#perframe
// THE REFERENCE STEP. `frame.resScale` is the first probed call in mn_loop and
// it is unconditional, so its `calls` counter IS the frame counter. Everything
// else is divided by it.
//
// WHY THIS EXISTS AT ALL, AND IT IS THE ONE PIECE OF ARITHMETIC IN THIS FILE
// THAT COULD HAVE LIED QUIETLY: MsProbe.stats().avg is PER CALL. physics.tick
// runs several times in one frame during catch-up. Summing avg across the steps
// would have reported a frame far cheaper than the frame actually is, and would
// have drawn physics as a small box while it was the largest cost on the device.
// The graph would have been confidently, plausibly wrong — which is worse than
// having no graph, because a wrong number gets acted on.
export const REF_STEP = 'frame.resScale';

export function snapshot(budgetMs) {
  let map = {};
  try { map = MsProbe.allAsMap() || {}; } catch (_) { map = {}; }

  const ref = map[REF_STEP];
  const frames = ref && ref.calls > 0 ? ref.calls : 0;

  const boxes = [];
  let measured = 0, missing = 0, sum = 0;

  for (const step of ORDER) {
    const st = map[step.label] || null;
    const has = !!st && Number.isFinite(st.avg) && st.n > 0;
    // Calls per frame. 1 for almost everything; >1 for the catch-up run; and
    // BELOW 1 for a gated step that ran on some frames and not others — which
    // is exactly right, because a step that runs a third of the time costs a
    // third of its avg per frame and pretending otherwise overstates it.
    const rate = has && frames > 0 ? st.calls / frames : 1;
    const work = has ? st.avg * rate : 0;
    if (has) { measured++; sum += work; } else { missing++; }
    boxes.push({
      label: step.label,
      lane: laneOf(step.label),
      gated: step.gated,
      addr: addressOf(step.label),
      // → fl_model.md#present
      // PRESENT means a sample exists this window. A gated step with no sample
      // is ABSENT — the route bypassed it — and that is a different fact from a
      // step that ran and cost nothing. The painter is required to draw them
      // differently and check-flow-graph asserts that it does.
      present: has,
      absent: !has && step.gated,
      silent: !has && !step.gated,
      work,
      perCall: has ? st.avg : 0,
      rate: +rate.toFixed(2),
      idle: has ? st.min : 0,
      bench: has ? st.max : 0,
      calls: has ? st.calls : 0,
      n: has ? st.n : 0,
      thin: has ? !!st.thin : false,
      children: childrenOf(step.label, map),
    });
  }

  const budget = Number.isFinite(budgetMs) && budgetMs > 0 ? budgetMs : 16.67;
  const over = sum - budget;

  // → fl_model.md#stall
  // THE VERDICT, AND IT IS DELIBERATELY NARROW. This does not say "the panels
  // are slow". It says: the frame's measured work is N ms against a budget of B,
  // and the single largest box is L at M ms. Those are three facts and an
  // arithmetic, and every one of them is falsifiable against the Piano.
  //
  // IT REFUSES TO NAME A STALL WHEN THE FRAME FITS. A worst box is always a
  // worst box; a worst box inside budget is not a bottleneck, it is just the
  // biggest thing in a frame that finished on time. Naming it anyway is how a
  // measurement tool teaches its user to optimise noise.
  const ranked = boxes.filter(b => b.present).sort((a, b) => b.work - a.work);
  const worst = ranked[0] || null;
  const stalling = over > 0 && !!worst;

  return {
    boxes, ranked, budget, frames,
    sum: +sum.toFixed(3),
    over: +over.toFixed(3),
    fits: over <= 0,
    measured, missing,
    // → fl_model.md#thin
    // A SNAPSHOT WHERE MOST BOXES ARE THIN IS NOT A RESULT. The window has not
    // filled. The painter states this on the face rather than drawing confident
    // numbers over an empty ring — one run is not a result, and neither is one
    // twentieth of a window.
    thin: boxes.filter(b => b.present && b.thin).length,
    stall: stalling ? {
      label: worst.label,
      work: +worst.work.toFixed(3),
      share: +(worst.work / (sum || 1)).toFixed(3),
      // → fl_model.md#verdict
      // WHY IT IS STOPPING AND NOT FLOWING, IN ONE SENTENCE. `need` is what has
      // to come off this box for the frame to fit — not what would make it fast,
      // what would make it FIT. A target you can hit.
      need: +Math.min(worst.work, over).toFixed(3),
      enough: worst.work >= over,
    } : null,
  };
}

// → fl_model.md#explain
// THE SENTENCE THE PAGE EXISTS TO PRINT. A number nobody can act on is a number
// that teaches nothing, so this turns the snapshot into what to do next — and
// says plainly when the honest answer is "nothing, this is not a result yet".
export function explain(s) {
  if (!s) return 'no snapshot';
  if (s.measured === 0) return 'NO SAMPLES. The loop has not run, or the probe is off.';
  if (!s.frames) return `NO FRAME COUNT — ${REF_STEP} has no calls, so per-frame cost cannot be computed. Every figure below would be per-call and would understate the catch-up run.`;
  if (s.thin > s.measured / 2) return `THIN — ${s.thin}/${s.measured} boxes have not filled their window. Not a result yet.`;
  if (s.fits) return `FLUID · ${s.sum.toFixed(2)} ms of ${s.budget.toFixed(2)} ms. ${(s.budget - s.sum).toFixed(2)} ms spare. No stall to name.`;
  const k = s.stall;
  return k.enough
    ? `STALLING by ${s.over.toFixed(2)} ms. ${k.label} is ${k.work.toFixed(2)} ms (${(k.share * 100) | 0}% of the frame). Take ${k.need.toFixed(2)} ms off it and the frame fits.`
    : `STALLING by ${s.over.toFixed(2)} ms. ${k.label} is the largest at ${k.work.toFixed(2)} ms but is NOT enough on its own — this is spread, not one box.`;
}

// → fl_model.md#flowmodel
export const FlowModel = {
  ORDER, ORDER_LABELS, LANES, REF_STEP, laneOf, addressOf, childrenOf, snapshot, explain,
  get debugInfo() {
    const s = snapshot(16.67);
    return {
      steps: ORDER.length,
      measured: s.measured,
      missing: s.missing,
      thin: s.thin,
      verdict: explain(s),
    };
  },
};

if (typeof window !== 'undefined') window._FlowModel = FlowModel;

export default FlowModel;
