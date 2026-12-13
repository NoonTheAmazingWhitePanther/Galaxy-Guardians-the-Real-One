// → re_sun-atlas.md#file
// @role: the sun's four PHASE atlases — flares, god rays, rays, tentacles. A phase atlas and not one sprite because these change SHAPE, where the halo only breathed and survived as a scale on the blit

import { PI2 } from '../core/co_math.js';
import { SUN } from '../core/co_state.js';
import { ManualOverrides, ScreenGov } from '../core/co_governor.js';
import { Accumulator } from './re_accumulator.js';
import { AnimOps } from '../core/co_anim-ops.js';
import { AtlasLedger } from '../core/co_atlas-ledger.js';
import { TENT_LOOP_TICKS, buildTentaclePopulation, drawTentacleFrame, tentacleSpan }
  from './sun/su_tentacle-loop.js';
import { RING_FRAMES } from './sun/su_ring-frames.js';
import { BLIT } from './sun/su_blit.js';

const MO = ManualOverrides;

// → re_sun-atlas.md#families
const FAMILIES = {
  flares:   { span: 2.0,  px: 160, weight: 3, dprCap: 1, step: 0.55,
              symmetry: false, knob: 'sunFlares'  },
  godRays:  { span: 18.0, px: 96,  weight: 1, dprCap: 1, step: 0.08,
              symmetry: true,  knob: 'sunGodRays' },
  rays:     { span: 7.0,  px: 160, weight: 3, dprCap: 1, step: 0.22,
              symmetry: true,  knob: 'sunRays'    },
  tentacles:{ span: null, px: 128, weight: 4, dprCap: 1, loop: TENT_LOOP_TICKS,
              symmetry: false, knob: 'sunTentacles' },
};

const _budgetKB = () => Math.max(256, Math.min(16384, MO.get('sunAtlasKB', 6144)));

// → re_sun-atlas.md#maxdestpx
export const maxDestPx = () => Math.max(1e5, Math.min(2e7, MO.get('sunAtlasMaxPx', 1.2e6)));
const _devMult  = () => Math.max(1, Math.min(2, Accumulator.dpr || 1));

function _canvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0);
  return c;
}

// → re_sun-atlas.md#framesfor
// THE BAKE LAW inverted: frames are no longer what the budget decides. Frames
// are the effective rate, so every baked frame is presented exactly once; the
// share of bytes is spent on px, and px is what gives way when it will not fit.
function _framesFor(name) {
  const f = FAMILIES[name];
  const totW = Object.values(FAMILIES).reduce((a, x) => a + x.weight, 0);
  const shareBytes = (_budgetKB() * 1024) * (f.weight / totW);
  const frames = ScreenGov.bakeFrames;
  const wantPx = Math.round(f.px * Math.min(_devMult(), f.dprCap ?? 2));
  const fitPx  = Math.floor(Math.sqrt(shareBytes / (4 * frames)));
  const px = Math.max(8, Math.min(wantPx, fitPx));
  // THE PLAY STEP IS PACED BY THE CALLBACK, NOT THE PRESENT RATE. AnimOps
  // advances once per rAF (check-animops §9), so the divisor is the PANEL's
  // rate and never the effective one. Reading effectiveHz here made a two
  // second loop play in half a second at a 15Hz present rate: the strip got
  // shorter with H while the advances stayed at 60, so the phase ran ~4x.
  // It was invisible until the present rate could genuinely fall below 60.
  const advanceHz = Math.max(1, ScreenGov.hz || 60);
  const step = f.loop
    ? frames / Math.max(1, (f.loop / 60) * advanceHz)
    : f.step;
  return { px, frames, step };
}

export const SunAtlas = {

  ...RING_FRAMES,
  ...BLIT,
  enabled: true,           // → re_sun-atlas.md#sunatlas

  _atlas: {},
  _pop:   null,
  _baked: false,
  _lastBakeAt: -1e9,
  _thrash: 0,
  _skipped: {},
  _key: '',
  _rebakes: 0,
  _bytes: 0,
  _failed: '',

  _keyOf(col, radius, k) {
    // → re_sun-atlas.md#keyof
    return `${Math.round(radius)}|${k.flares}|${k.godRays}|${k.rays}|${k.tentacles}` +
           `|${_budgetKB()}|${_devMult()}|${TENT_LOOP_TICKS}` +
           `|${ScreenGov.bakeFrames}`;
  },

  _bakeColour() { return { r: 255, g: 240, b: 137 }; },

  ensureFromKnobs(col, radius, k) {
    if (!this.enabled) return false;
    const key = this._keyOf(col, radius, k);
    if (key === this._key && this._baked) return true;

    // → re_sun-atlas.md#ensurefromknobs
    const now = (typeof performance !== 'undefined') ? performance.now() : Date.now();

    if (this._baked && now - this._lastBakeAt < 2000) return true;

    if (now - this._lastBakeAt < 4) {
      this._thrash++;
      if (this._thrash >= 3) {
        this.enabled = false;
        this._failed = `THRASH: rebaked ${this._thrash}x within one frame. ` +
          `Last two keys differ:\n  A: ${this._key}\n  B: ${key}\n` +
          `Two callers disagree about the key (\u00a743). Atlas DISABLED; the ` +
          `live path is running. Fix the disagreement, then knob sunAtlas 1.`;
        return false;
      }
    } else {
      this._thrash = 0;
    }

    if (!this._bake(this._bakeColour(), radius, k)) return false;
    this._key = key;
    this._lastBakeAt = now;
    this._rebakes++;
    this._baked = true;
    return true;
  },

  _bake(col, radius, k) {
    this._failed = '';
    this._bytes = 0;
    const base = `rgba(${col.r},${col.g},${col.b}`;
    const counts = { flares: k.flares, godRays: k.godRays, rays: k.rays, tentacles: k.tentacles };

    // → re_sun-atlas.md#bake
    this._pop = buildTentaclePopulation(k.tentacles);

    this._skipped = {};

    for (const name of Object.keys(FAMILIES)) {
      const spec = FAMILIES[name];

      const { px, frames, step } = _framesFor(name);
      const cols = Math.ceil(Math.sqrt(frames));
      const rows = Math.ceil(frames / cols);
      const sheet = _canvas(px * cols, px * rows);
      if (!sheet) { this._failed = `no canvas for ${name}`; return false; }
      const ctx = sheet.getContext('2d');
      if (!ctx) { this._failed = `no 2d context for ${name}`; return false; }

      const span = spec.span === null ? tentacleSpan(radius) : radius * spec.span;
      const s = (px / 2) / span;                  // → re_sun-atlas.md#s

      const nEl = Math.max(1, counts[name] | 0);
      const sweep = (spec.symmetry && nEl > 1) ? (PI2 / nEl) : PI2;

      for (let fi = 0; fi < frames; fi++) {
        ctx.save();
        ctx.translate((fi % cols) * px + px / 2, Math.floor(fi / cols) * px + px / 2);
        ctx.scale(s, s);
        if (spec.loop) {
          drawTentacleFrame(ctx, this._pop, (fi * spec.loop) / frames,
                            radius, col, counts[name]);
        } else {
          this[`_draw_${name}`](ctx, radius, base, col, counts[name], (fi / frames) * sweep);
        }
        ctx.restore();
      }

      this._atlas[name] = { canvas: sheet, frames, cols, px, span };
      this._bytes += px * cols * px * rows * 4;

      const playStep = spec.loop ? step : step * (sweep / PI2);
      AnimOps.register(`sun.${name}`, { frames, step: playStep, family: 'sun' });
      AnimOps.setWarm(`sun.${name}`, true, frames);
    }

    AtlasLedger.declare('sun', this._bytes, { rebakes: this._rebakes });
    return true;
  },

  get debugInfo() {
    const per = {};
    for (const [n, a] of Object.entries(this._atlas)) per[n] = `${a.frames}f @${a.px}px`;
    return {
      state: !this.enabled ? 'live (A/B off)'
           : this._failed ? `FAILED: ${this._failed}`
           : this._atlas.rays ? 'baked' : 'pending',
      rebakes: this._rebakes,
      kb: Math.round(this._bytes / 1024),
      budgetKB: _budgetKB(),
      skipped: this._skipped,
      thrash: this._thrash,
      loopTicks: TENT_LOOP_TICKS,
      effectiveHz: ScreenGov.effectiveHz,
      bakeFrames: ScreenGov.bakeFrames,
      population: this._pop ? this._pop.length : 0,
      families: per,
      key: this._key || '\u2014',
    };
  },

  clear() {
    for (const n of Object.keys(this._atlas)) AnimOps.setWarm(`sun.${n}`, false);
    this._atlas = {}; this._pop = null; this._key = ''; this._bytes = 0;
  },
};

if (typeof window !== 'undefined') window._SunAtlas = SunAtlas;

export default SunAtlas;
