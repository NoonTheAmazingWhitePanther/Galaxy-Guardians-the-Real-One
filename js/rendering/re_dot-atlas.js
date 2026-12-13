// → re_dot-atlas.md#file
// @role: the imposter — BLIT every frame unconditionally, REFRESH on a cadence. Separating those two is the whole design; the old stability heuristic coupled them and kept growing holes of the same shape

import { MsProbe } from '../core/co_ms-probe.js';
import { AtlasLedger } from '../core/co_atlas-ledger.js';
import { QueOps } from '../core/co_que-ops.js';

// Linear ratio a canvas may exceed its sprite before it is given back: 2 means
// at most 4x the pixels are retained, which is two rungs of the sqrt(2) ladder.
const HOLD_RATIO = 2;
// Above this, holding costs more than the reallocation it avoids: 512x512x4 is
// the clamp ceiling, so only a sprite already at maximum shrinks on sight.
const HOLD_EAGER_BYTES = 1048576;

export const DotAtlas = {
  REFRESH_HOT_MS: 0,       // → re_dot-atlas.md#dotatlas
  REFRESH_COLD_MS: 400,

  SCREEN_PROMINENCE_PX: 40,
  MAX_COLD_SLOWDOWN: 4,

  debugInfo: {
    activeCaches: 0,
    totalBodies: 0,
    get clampedPx512() { return DotAtlas.clamps; },
    get spriteMB() { return +(DotAtlas._spriteBytes / 1048576).toFixed(2); },
    get reallocs() { return DotAtlas.reallocs; },
    get holds() { return DotAtlas.holds; },
    get holdPct() {
      const t = DotAtlas.reallocs + DotAtlas.holds;
      return t ? +(DotAtlas.holds * 100 / t).toFixed(1) : 0;
    },
  },

  _spriteBytes: 0,
  _spriteCount: 0,
  clamps: 0,
  reallocs: 0,
  holds: 0,

  bakes: {
    firstEver:   0,
    total:       0,
    lastFirstAt: -Infinity,
  },

  initCache: (body) => {
    // → re_dot-atlas.md#initcache
    if (body.heat && body.heat >= 2.0) {
      return null;
    }
    return {
      billboardCanvas: null,
      lastRefresh: -Infinity
    };
  },

  refresh: (body, cache, drawNormalFn, density = 1) => {
    // → re_dot-atlas.md#refresh
    const _firstEver = !cache.billboardCanvas;
    DotAtlas.bakes.total++;
    if (_firstEver) {
      DotAtlas.bakes.firstEver++;
      DotAtlas.bakes.lastFirstAt = performance.now();
    }
    MsProbe.call('dotatlas.captureSprite', () => {
      const span = Math.ceil(body.radius * 4);        // → re_dot-atlas.md#span
      let k = Math.max(0.05, density);
      let size = Math.ceil(span * k);
      // THE ONE PLACE UNDERSAMPLING SURVIVES, so it is counted. The ladder
      // rounds up and can no longer lose detail; this ceiling still can, and a
      // silent ceiling is the same as no ceiling. At zoom 1 on dpr 2 it takes
      // 72 of 160 bodies — a fact no readout carried before.
      if (size > 512) { size = 512; k = size / span; DotAtlas.clamps++; }
      if (size < 8)   { size = 8;   k = size / span; }
      // CANVAS HYSTERESIS. Assigning `.width` RESETS AND REALLOCATES the
      // backing store — that is the spec, not an implementation detail — so
      // the old line reallocated all 160 sprites mid-pinch the moment the
      // density ladder stepped. The bake still reruns on every density change,
      // because the drawing is scaled by k; only the ALLOCATION is spared.
      // The sprite now lives in a sub-rect of a canvas that may be larger.
      const cap = cache.billboardCanvas ? cache.billboardCanvas.width : 0;

      // Growing always reallocates. Shrinking holds — but only while holding
      // is cheap. HOLD_RATIO bounds retained waste at 4x pixels; above
      // HOLD_EAGER_BYTES the absolute cost outweighs the churn saved and the
      // canvas gives way at once, so a zoom-out from a heavy view does not
      // strand its peak. Small sprites hold, big sprites shrink.
      const tooSmall = cap < size;
      const tooBig   = cap > size * HOLD_RATIO ||
                       (cap > size && cap * cap * 4 > HOLD_EAGER_BYTES);
      if (!cache.billboardCanvas || tooSmall || tooBig) {
        DotAtlas._spriteBytes += (size * size - cap * cap) * 4;
        if (DotAtlas._spriteBytes < 0) DotAtlas._spriteBytes = 0;
        cache.billboardCanvas = document.createElement('canvas');
        cache.billboardCanvas.width  = size;
        cache.billboardCanvas.height = size;
        DotAtlas.reallocs++;
      } else {
        DotAtlas.holds++;
      }
      AtlasLedger.declare('dotAtlas', DotAtlas._spriteBytes,
        { sprites: ++DotAtlas._spriteCount, clampedPx512: DotAtlas.clamps });

      const bctx = cache.billboardCanvas.getContext('2d');
      bctx.save();

      // A HELD CANVAS IS NOT A FRESH ONE. Reallocation used to clear as a side
      // effect; a reused canvas still holds the previous bake and the new draw
      // would composite over it. Only the sub-rect is ever read, so only the
      // sub-rect needs clearing.
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, size, size);

      bctx.scale(k, k);
      bctx.translate(span / 2 - body.cx, span / 2 - body.cy);
      drawNormalFn(bctx);

      bctx.restore();
      cache.bakeK       = k;
      cache.bakeSize    = size;   // the LIVE sub-rect, which is not bc.width
      cache.bakedDensity = density;
      cache.lastRefresh = performance.now();
    });
  },

  draw: (ctx, body, cache, drawNormalFn, screenRadius = Infinity, density = 1) => {
    const now = performance.now();
    const hot = !!(body.heat && body.heat > 0.05);

    let interval;
    if (hot) {
      interval = DotAtlas.REFRESH_HOT_MS;    // → re_dot-atlas.md#draw
    } else {
      const prominence = Math.min(1, screenRadius / DotAtlas.SCREEN_PROMINENCE_PX);
      const slow = 1 + (1 - prominence) * (DotAtlas.MAX_COLD_SLOWDOWN - 1);
      interval = DotAtlas.REFRESH_COLD_MS * slow;
    }

    const firstEver = !cache.billboardCanvas;
    const densityStale = !firstEver && cache.bakedDensity !== undefined &&
                         cache.bakedDensity !== density;
    const due = firstEver || densityStale ||
                (now - cache.lastRefresh) >= interval;

    if (due && (firstEver || hot || QueOps.remaining() > 0)) {
      DotAtlas.refresh(body, cache, drawNormalFn, density);
    }

    const bc = cache.billboardCanvas;
    const k = cache.bakeK || 1;
    // THE SOURCE RECT IS bakeSize, NEVER bc.width. Under hysteresis the canvas
    // may be larger than the sprite in it, and reading the whole canvas would
    // blit the empty margin as if it were the body — the planet would shrink
    // inside its own footprint on every held frame.
    const src = cache.bakeSize || bc.width;
    const w = src / k, h = src / k;
    ctx.drawImage(bc, 0, 0, src, src, body.cx - w / 2, body.cy - h / 2, w, h);
  }
};

if (typeof window !== 'undefined') window._DotAtlas = DotAtlas;
