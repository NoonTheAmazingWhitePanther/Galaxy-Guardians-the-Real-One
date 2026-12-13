// → de_fps-detail.md#file
// @role: THE DETAIL LINE under the FPS bar — one string, built at 1Hz, and EMPTY whenever the presentation path is raw. It reports only what has been bent away from raw, so a blank line means "nothing is being done to the picture" and not "nothing is known"

import { RenderGov } from '../core/co_governor.js';
import { RenderPulse } from '../core/co_render-pulse.js';
import { AlphaPlay } from '../rendering/re_alpha-play.js';
import { Partial } from '../rendering/re_partial.js';
import { FpsCounter } from './de_fps-counter.js';
import { panelHz, screenRate } from './fps-piano/fp_screen.js';
import { subDiv } from './fps-piano/fp_temporal.js';

// → de_fps-detail.md#one-second
// THE SAME BEAT FpsCounter ALREADY KEEPS. paintFps and virtualFps are only
// republished on a 1000ms boundary, so a line rebuilt faster than that would
// redraw identical bytes and charge the DOM for it. Between beats this module
// is one subtraction and a compare.
const BEAT_MS = 1000;

// → de_fps-detail.md#raw
// WHAT RAW MEANS, IN ONE PLACE. Six conditions, each read from the module that
// OWNS the value — nothing here recomputes a signature (ru_08). Raw is the path
// the engine takes when no knob has been turned: present every vsync the panel
// offers, skip nothing, subdivide nothing, blit opaque, refresh the whole
// frame. Any one of these off the neutral value makes the line visible, and the
// line names only the ones that moved.
//
// NOT READ FROM THE PIANO'S PS RECORD. PS.screenHz and PS.simFps are written by
// the Piano's own prepare() and rebuildTemporal(), so on a session where the
// panel has never been opened they hold their construction defaults — 60 and 0
// — and a bar that trusted them would print a confident wrong number on exactly
// the run where nobody could see the Piano to check it. screenRate() and
// panelHz() read the knob and the governor directly and are live either way.
function readState() {
  const present  = RenderPulse.hz;
  const panel    = panelHz();
  const target   = screenRate();
  const skip     = RenderGov.frameSkip | 0;
  const base     = RenderGov.BASE | 0;
  const alpha8   = AlphaPlay.raw;
  const regions  = Partial.regions;
  // → de_fps-detail.md#divisor
  // ASKED FOR, NEVER DERIVED. fp_temporal is explicit that the division is the
  // SETTING and the slot count is its consequence: recomputing it as
  // simFps/slots silently promotes a x2 to a x8 across a rate change, which is
  // the exact bug that comment was written to close. subDiv() defaults to 1,
  // which is also the raw value, so a session where the Piano was never opened
  // reads correctly rather than reading unknown.
  const divisor  = subDiv();

  return {
    present, panel, target, skip, base, alpha8, regions, divisor,
    even:    RenderPulse.isEvenRate,
    real:    FpsCounter.paintFps,
    virtual: FpsCounter.virtualFps,

    // → de_fps-detail.md#capped
    // UNCAPPED IS target >= panel, NOT target === Infinity. fp_screen resolves
    // uncapped to a finite number on purpose — Infinity does not survive the
    // JSON round trip co_prefs-store puts hand-set knobs through — so the test
    // has to be the comparison and not the sentinel.
    capped:  target < panel,
  };
}

// → de_fps-detail.md#israw
function isRaw(s) {
  return s.present === s.panel
      && s.skip    === 0
      && s.divisor === 1
      && s.alpha8  === 255
      && s.regions === 1
      && !s.capped;
}

// → de_fps-detail.md#delta
// Δ IS AGAINST THE PRESENT RATE, AND IS NOT THE PIANO'S `expected`. fp_stats
// publishes a `presented`/`expected` pair where expected is the MASK's
// arithmetic — how many keys the pattern lights, clamped to the screen. That
// pair is the authority and this is not a second copy of it (ru_08): Δ here is
// the simpler question the top bar can always answer, delivered paints against
// the rate the pulse is asking for. When the Piano is open its pair is the
// finer reading and the two are allowed to disagree out loud.
const fmtDelta = (real, want) => {
  const d = Math.round(real - want);
  return d === 0 ? 'Δ0' : (d > 0 ? `Δ+${d}` : `Δ${d}`);
};

export const FpsDetail = {
  text: '',
  visible: false,
  _next: 0,
  _last: null,

  // → de_fps-detail.md#sample
  // CALLED FROM frameGovernors, WHICH ALREADY HOLDS `t`. Not performance.now()
  // — that would be a clock read per frame to decide whether to do nothing.
  sample(now) {
    if (now < this._next) return false;   // → de_fps-detail.md#sample
    this._next = now + BEAT_MS;

    const s = readState();

    if (isRaw(s)) {
      this.visible = false;
      if (this._last !== '') { this._last = ''; this.text = ''; return true; }
      return false;
    }

    const parts = [
      fmtDelta(s.real, s.present),
      `real ${s.real.toFixed(0)}`,
      `virt ${s.virtual.toFixed(0)}`,
    ];

    // ONLY WHAT MOVED. A segment printed at its neutral value is noise that
    // teaches the reader to stop reading the line.
    if (s.capped)        parts.push(`cap ${s.target}Hz`);
    else if (s.present !== s.panel) parts.push(`present ${s.present}Hz`);
    if (s.skip > 0)      parts.push(`skip ${s.skip}/${s.base}`);
    if (s.divisor > 1)   parts.push(`÷${s.divisor}`);
    if (s.alpha8 < 255)  parts.push(`α ${s.alpha8}/255`);
    if (s.regions > 1)   parts.push(`rgn ${s.regions}`);
    if (!s.even)         parts.push('ODD');

    const next = parts.join('  ·  ');
    this.visible = true;
    if (next === this._last) return false;
    this._last = next;
    this.text  = next;
    return true;
  },

  reset() {
    this._next = 0;
    this._last = null;
    this.text  = '';
    this.visible = false;
  },

  get debugInfo() {
    const s = readState();
    return { raw: isRaw(s), visible: this.visible, text: this.text, ...s };
  },
};

if (typeof window !== 'undefined') window._FpsDetail = FpsDetail;
export default FpsDetail;
