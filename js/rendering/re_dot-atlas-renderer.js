// → re_dot-atlas-renderer.md#file
// @role: the billboard call site — every body draws through DotAtlas.draw. There is NO bypass path: the old burn bypass skipped refresh-tracking too, which is how stale sprites came back

import { DotAtlas } from './re_dot-atlas.js';
import { CameraModule } from '../camera/ca_camera.js';
import { MsProbe } from '../core/co_ms-probe.js';
import { Accumulator } from './re_accumulator.js';
import { ManualOverrides } from '../core/co_governor.js';

// → re_dot-atlas-renderer.md#density-rungs
// THE LADDER IS GEOMETRIC, AND IT ROUNDS UP.
//
// Rungs exist for hysteresis, not for coarseness: sizing a sprite to the exact
// need would rebake every body on every frame of a pinch. What was wrong was
// the SHAPE of the old ladder, not the fact of it. It was linear-ish and its
// floor was 0.25, twelve times above what the default camera asks for — at
// zoom 0.08 a sprite carried 9.8x the pixels the screen could show, and worst
// on dpr 1, which is the cheap device this engine exists for. The two dpr
// values were also indistinguishable at the default view: both snapped to the
// same floor rung, so the POCO's second pixel bought nothing.
//
// A sqrt(2) ladder bounds the error as a RATIO rather than an absolute, so one
// table is correct at every zoom instead of at one. Paired with rounding UP it
// gives 1.0x to 2.0x pixels everywhere, and never less than 1.0.
//
// ROUNDING UP IS THE LAW, NOT A TUNING. Nearest-rung could land BELOW the need
// — 0.7x of it at zoom 0.15 on dpr 2 — which is a quality loss nobody declared
// and nobody could see. This is a reduction of computing power and not of
// quality; undersampling is no longer reachable from here.
const DENSITY_RUNGS = [
  0.0625, 0.0884, 0.125, 0.1768, 0.25, 0.3536, 0.5, 0.7071,
  1.0, 1.4142, 2.0, 2.8284, 4.0, 5.6569, 8.0,
];

// The top rung is 8 and not the old 3 because dpr 2 at max zoom genuinely asks
// for 8. The 512px clamp in DotAtlas.refresh is the memory backstop and the one
// place undersampling may still happen — it is a declared ceiling, so it is
// allowed to win, but it is the ONLY thing allowed to.
const _snapDensity = (v) => {
  for (const r of DENSITY_RUNGS) if (r >= v) return r;
  return DENSITY_RUNGS[DENSITY_RUNGS.length - 1];
};

export const DotAtlasRenderer = {
  caches: new Map(),   // → re_dot-atlas-renderer.md#dotatlasrenderer

  initBody: (body) => {
    MsProbe.call('dotatlas.initBody', () => {
      if (!DotAtlasRenderer.caches.has(body.id)) {
        const cache = DotAtlas.initCache(body);
        if (cache) {   // → re_dot-atlas-renderer.md#initbody
          DotAtlasRenderer.caches.set(body.id, cache);
        }
      }
    });
  },

  draw: (ctx, body, drawNormalFn) => {
    MsProbe.call('dotatlas.draw', () => {
      // → re_dot-atlas-renderer.md#draw
      if (body.heat && body.heat >= 2.0) {
        return;
      }

      if (body.tween && body.tween.active) {
        drawNormalFn();
        return;
      }

      const cam = CameraModule.cam;
      const halfW = (CameraModule.width  / 2) / cam.zoom;
      const halfH = (CameraModule.height / 2) / cam.zoom;
      const padding = body.radius * 1.5;
      if (body.cx + padding < cam.x - halfW ||
          body.cx - padding > cam.x + halfW ||
          body.cy + padding < cam.y - halfH ||
          body.cy - padding > cam.y + halfH) {
        return;
      }

      DotAtlasRenderer.initBody(body);
      const cache = DotAtlasRenderer.caches.get(body.id);

      if (!cache) {
        drawNormalFn();
        return;
      }

      const screenRadius = body.radius * cam.zoom;

      const bbScale = Math.max(0.25, Math.min(2, ManualOverrides.get('billboardScale', 1)));
      const density = _snapDensity((Accumulator.dpr || 1) * cam.zoom * bbScale);

      DotAtlas.draw(ctx, body, cache, drawNormalFn, screenRadius, density);

      DotAtlas.debugInfo.activeCaches = DotAtlasRenderer.caches.size;
      DotAtlas.debugInfo.totalBodies = 0;
    });
  },

  clearAll: () => {
    DotAtlasRenderer.caches.clear();
  }
};
