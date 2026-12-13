// → tc_probe.md#file
// @role: THE RE-TEST — synthetic taps at randomized human-like timing against real recorded regions, verdict Yes/No/Maybe/Skip per region

import { TouchRoutes } from './tc_routes.js';

/* → tc_probe.md#why
 * "RANDOM Hz" IS NOT NOISE FOR ITS OWN SAKE. IT IS THE ACTUAL FAILURE MODE.
 *
 * A synthetic tap loop at a fixed interval tests one thing: whether the
 * device can answer a metronome. No person taps like a metronome. A missed
 * touch that only happens when two taps land 43ms apart — a double-tap
 * mis-registering as a drag, a debounce window eating the second contact —
 * is invisible to a fixed-Hz sweep and is exactly the kind of bug a person
 * hits by accident. Jittered timing is what makes the re-test resemble the
 * thing it is standing in for.
 *
 * THE JITTER IS BOUNDED, NOT UNBOUNDED. Human taps are irregular, not
 * arbitrary — nobody taps once a minute inside a rapid interaction and nobody
 * taps at 200Hz either. HZ_MIN/HZ_MAX bound the interval to a range a real
 * thumb produces, and the distribution is checked in the gate below so a
 * broken RNG cannot silently narrow to a single value and stop being a jitter
 * at all.
 *
 * THIS FILE NEVER TOUCHES A REAL DEVICE FROM A GATE. dispatchEvent on a
 * synthetic PointerEvent requires a DOM, and Node has none. What check-
 * touch-probe.mjs can prove is the MATH — the interval distribution, the
 * region geometry, the verdict thresholds. Whether a dispatched tap actually
 * registers is device truth, and only the POCO is the authority on that
 * (the standing law, unchanged by this file).
 */

const HZ_MIN = 1;      // → tc_probe.md#hz-min   slowest deliberate tap, ~1/s
const HZ_MAX = 8;      // → tc_probe.md#hz-max   fastest rapid double-tap a thumb produces
const TRIES  = 5;      // → tc_probe.md#tries    taps per region before a verdict is called

/* → tc_probe.md#jitter
 * ONE PRODUCER OF THE INTERVAL. A gate that wants to check the distribution
 * calls this directly rather than re-deriving "what interval range does the
 * probe use" from a copy — ru_08, same failure class as beatFit's twin. */
export function jitterMs(rand = Math.random) {
  const hz = HZ_MIN + rand() * (HZ_MAX - HZ_MIN);
  return 1000 / hz;
}

/* → tc_probe.md#verdict
 * FOUR STATES, NOT TWO. A region that responds every time is Yes. One that
 * never responds is No. Both are rare on real hardware — most regions are
 * Maybe, responding on some tries and not others, and collapsing that into a
 * boolean would hide the exact thing worth knowing: HOW consistent is it.
 * Skip is not a failure, it is the honest answer for a region with too little
 * real data to test at all — reporting Yes or No on n=1 would be a guess
 * wearing a verdict's clothes. */
export function classify(hits, tries) {
  if (tries === 0) return 'Skip';
  if (hits === tries) return 'Yes';
  if (hits === 0) return 'No';
  return 'Maybe';
}

export const TouchProbe = {
  /* → tc_probe.md#run
   * `tap(x, y)` IS SUPPLIED BY THE CALLER, NEVER IMPORTED. This module has no
   * opinion about how a synthetic tap is dispatched — dispatchEvent on a real
   * canvas in the browser, or a scripted stand-in in a gate. Importing a
   * concrete dispatcher here would make the math untestable without a DOM,
   * which is the exact coupling tc_probe.md#why says a gate cannot pay for. */
  async run(tap, { rand = Math.random, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
    const { regions, dropped, total } = TouchRoutes.regions();
    const results = [];

    for (const r of regions) {
      let hits = 0;
      for (let i = 0; i < TRIES; i++) {
        await sleep(jitterMs(rand));
        const x = r.minX + rand() * Math.max(1, r.maxX - r.minX);
        const y = r.minY + rand() * Math.max(1, r.maxY - r.minY);
        if (await tap(x, y)) hits++;
      }
      results.push({ ...r, hits, tries: TRIES, verdict: classify(hits, TRIES) });
    }

    return { results, dropped, totalPoints: total };
  },

  /* → tc_probe.md#report
   * THE EYE QUESTION THIS CANNOT ANSWER FOR ITSELF. A region can report Yes on
   * every synthetic tap and still feel wrong under a real thumb — dispatched
   * PointerEvents skip the browser's own hit-testing quirks, hover states, and
   * the felt latency between contact and response. This is why a touch
   * template needs eye, not just needs: `tp_render.md#eye-never-zero` applies
   * here exactly as it does everywhere else in the book. */
  summarize(run) {
    const by = { Yes: 0, No: 0, Maybe: 0, Skip: 0 };
    for (const r of run.results) by[r.verdict]++;
    return {
      ...by,
      regions: run.results.length,
      droppedPoints: run.dropped,
      totalPoints: run.totalPoints,
    };
  },
};

export default TouchProbe;
