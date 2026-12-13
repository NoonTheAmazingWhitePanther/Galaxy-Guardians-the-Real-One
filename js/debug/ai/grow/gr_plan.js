// → gr_plan.md#file
// @role: the GROW profiles and the argument parser — what "best quality" MEANS as a number, and
// how `grow best quality 50p 60hz` becomes a target. Part of grow

import { KnobList } from '../../../ui/maps/ma_knob-list.js';

// → gr_plan.md#budget
// FIVE TO TEN MINUTES, DECLARED. Every stage draws from one wall clock and the
// search stops when the clock says so, not when the knob list ends. A run that
// overruns its budget on a hot phone is measuring the thermal envelope, not the
// knobs — ru_01, the instrument must not change the experiment.
export const GROW_BUDGET_MS = 8 * 60 * 1000;
export const GROW_HARD_MS   = 10 * 60 * 1000;

// → gr_plan.md#profiles
// EACH PROFILE IS AN OBJECTIVE FUNCTION, NOT A LIST OF KNOB VALUES. A hard-coded
// "quality preset" is a guess about a device dressed up as a setting. These say
// what to MAXIMISE and what must not break, and the device answers with numbers.
//
// score(m, t) — higher is better. m is a measurement, t the target.
//   m.avg      mean frame ms
//   m.p95      95th percentile frame ms
//   m.dropped  refresh beats missed against the panel
//   m.quality  the quality index, 0..1, computed in gr_search from the visual knobs
//
// QUALITY IS SELF-IMPLICIT, Noon's ruling: higher quality of everything. So the
// index is the mean of every visual knob's position in its own range, and the
// profile decides how much a missed beat is allowed to cost it.
export const GROW_PROFILES = {
  idle: {
    name: 'IDLE',
    planets: 0,
    // → gr_plan.md#idle
    // IDLE IS A MODE, NOT AN EMPTY STAGE. Noon's correction: this is the engine
    // doing ABSOLUTELY NOTHING but playing already-baked frames. No physics tick
    // — not four a frame, not one. No touch. No map data. Just AnimOps walking
    // an atlas it computed earlier, which is what a cutscene or a long sequence
    // actually costs.
    //
    // THE DOORS ARE REAL AND THEY WERE READ, NOT ASSUMED. mn_loop.js:99 puts the
    // whole physics block behind `!state.paused && state.physSpeed > 0`, so one
    // flag removes it entirely. mn_loop.js:284 calls animopsTick OUTSIDE that
    // guard, so baked playback survives a paused engine. Those two facts are the
    // only reason this mode can exist at all.
    //
    // A SLOW IDLE IS A FINDING, NOT A SETTING. If the engine cannot hold the
    // panel rate while doing nothing but blitting baked frames, no knob in the
    // sweep below is the problem — something is running that should not be, and
    // the report says so instead of tuning around it.
    idleMode: true,
    score: (m, t) => m.dropped > t.slack ? -1e6 : m.quality * 100 - m.avg * 0.05,
    holds: 'physics OFF, input OFF, AnimOps playback only — the cost of a cutscene',
  },
  quality: {
    name: 'BEST QUALITY',
    planets: 80,
    // Quality dominates. A dropped beat is fatal, not costly — a beautiful
    // picture that stutters is not a quality setting, it is a broken one.
    score: (m, t) => m.dropped > t.slack ? -1e6 : m.quality * 100 - m.p95 * 0.02,
    holds: 'the target rate held, then everything visual as high as it will go',
  },
  performance: {
    name: 'BEST PERFORMANCE',
    planets: 80,
    // Frame time dominates and quality is a tiebreak. p95, not mean: the worst
    // frames are what a hand feels, and a mean can hide them completely.
    score: (m, t) => -(m.p95 * 10) - m.dropped * 25 + m.quality * 2,
    holds: 'the lowest p95 frame time this device will give at this load',
  },
  battery: {
    name: 'BEST BATTERY SAVER',
    planets: 80,
    // WORK DONE IS THE COST, NOT FRAME TIME. Finishing a frame in 4ms and then
    // waiting 12 burns more than finishing in 8. So this rewards a LOW rate held
    // exactly, and punishes headroom — headroom is work the device paid for and
    // the eye never received.
    score: (m, t) => m.dropped > t.slack ? -1e6 : -(m.beatsPerSec * 2) - m.avg * 3 + m.quality * 8,
    holds: 'the fewest presented beats and the least work per beat that still holds',
  },
  night: {
    name: 'BEST NIGHT THINKING',
    planets: 80,
    // GUESSED, AND SAID SO. Noon named this profile and did not define it. The
    // reading taken here: a long quiet session — low motion, low rate, low heat,
    // quality kept because the screen is being LOOKED at rather than played, and
    // stability valued over peak. If that is the wrong reading the objective is
    // one line and it is this one. It must not be left to look measured.
    score: (m, t) => m.dropped > t.slack ? -1e6 : m.quality * 60 - m.spread * 20 - m.beatsPerSec,
    holds: 'GUESSED — steady and quiet: low spread, low rate, quality kept',
    guessed: true,
  },
  power: {
    name: 'BEST POWER CONNECTED',
    planets: 80,
    // No thermal restraint and no battery term. Reach the target rate and then
    // spend everything left on the picture.
    score: (m, t) => m.dropped > t.slack ? -1e6 : m.quality * 100 - m.dropped * 40,
    holds: 'the target rate reached first, then every remaining millisecond spent on quality',
  },
};

// → gr_plan.md#aliases
// The words as Noon says them. "best" is noise and is dropped; the rest are the
// multi-word names spelled out, because `grow best battery saver` is what a hand
// types and `grow battery` is what a parser wants.
const ALIAS = {
  'idle': 'idle',
  'quality': 'quality',
  'performance': 'performance',
  'battery': 'battery', 'battery saver': 'battery', 'saver': 'battery',
  'night': 'night', 'night thinking': 'night', 'thinking': 'night',
  'power': 'power', 'power connected': 'power', 'connected': 'power',
};

// → gr_plan.md#parse
// `grow best quality 50p 60hz` → { profile, planets: 50, hz: 60 }
// N p  planets.  N hz  target rate.  Order does not matter; neither does "best".
//
// HZ FALLS BACK TO THE REAL PANEL, Noon's ruling. Not to 60, and not to a
// declared default — to what the glass in the hand is actually doing. A target
// of 60 on a 90Hz panel is a test of a device nobody owns.
export function growParse(argv, panelHz) {
  const toks = (argv || []).map(s => String(s).toLowerCase()).filter(Boolean);
  let planets = null, hz = null;
  const words = [];

  for (const t of toks) {
    let m;
    if ((m = t.match(/^(\d+)\s*p$/)))  { planets = +m[1]; continue; }
    if ((m = t.match(/^(\d+)\s*hz$/))) { hz = +m[1]; continue; }
    if (t === 'best') continue;
    words.push(t);
  }

  const phrase = words.join(' ');
  // → gr_plan.md#bare-load
  // `grow 80p` NAMES NO PROFILE AND IS STILL A COMMAND. Noon listed it beside
  // `grow idle` as the pair — nothing on the stage, then eighty. Idle already
  // carries its own objective, so the bare load takes the one he asked the pair
  // to answer: best quality. Defaulted, and the report says DEFAULTED so it is
  // never mistaken for a profile that was chosen.
  let defaulted = false;
  let key = ALIAS[phrase] || ALIAS[words[0]] || null;
  if (!key && !words.length && planets !== null) { key = 'quality'; defaulted = true; }
  if (!key) {
    return { error: `unknown profile "${phrase || '(none)'}" — one of: idle, quality, performance, battery saver, night thinking, power connected` };
  }

  const p = GROW_PROFILES[key];
  return {
    key,
    profile: p,
    defaulted,
    planets: planets === null ? p.planets : planets,
    hz: hz === null ? panelHz : hz,
    hzFromPanel: hz === null,
  };
}

// → gr_plan.md#visual-knobs
// WHICH KNOBS ARE "QUALITY". Read from the knob catalogue, not declared here —
// THE HARVEST LAW, the same reason KnobList does not re-declare knobs. A knob
// counts as visual when its own panel row says so; the fallback is the name,
// and the fallback is REPORTED so a wrong guess is visible rather than baked in.
const VISUAL_HINT = /scale|res|quality|frames|count|size|bake|glow|trail|star|alpha|partial|skip|div|regions/i;

export function growVisualKnobs() {
  let cat = [];
  try { cat = KnobList.list() || []; } catch (_) { return { knobs: [], byName: 0 }; }
  const out = [];
  let byName = 0;
  for (const k of cat) {
    const spec = k.spec || {};
    const lo = +spec.min, hi = +spec.max;
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo === hi) continue;
    const declared = spec.visual === true || spec.group === 'visual';
    const guessed  = !declared && VISUAL_HINT.test(k.key);
    if (!declared && !guessed) continue;
    if (guessed) byName++;
    // → gr_plan.md#higher-is-better
    // NOT EVERY VISUAL KNOB IMPROVES WITH ITS MAXIMUM. frameSkip, partialRegions
    // and div knobs get BETTER as they go DOWN. Reading all of them as
    // "higher is prettier" would score a skipping, quarter-refreshed screen as
    // maximum quality, which is the exact inversion that makes a preset lie.
    const inverted = /skip|div|regions|interval|ms$/i.test(k.key);
    out.push({ key: k.key, lo, hi, inverted, guessed });
  }
  return { knobs: out, byName };
}
