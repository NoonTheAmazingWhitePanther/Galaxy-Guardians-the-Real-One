// → re_cull.md#file
// @role: THE REGION CULL — a body's conservative screen box against the region being repainted. Skips the per-body WORK the clip was already discarding the pixels of; over-inclusion is free, under-inclusion is a scar

// → re_cull.md#why
// THE CLIP STOPS THE RASTERIZER, NOT THE LOOP. With partial refresh on, every
// body was still visited, still hull-built, still asked to draw, and the
// canvas threw the result away outside the region. This asks the cheap
// question first — could this body have touched that rect at all — using only
// numbers already on the body, never a walk of its particles.
//
// PIXEL-IDENTICAL BY CONSTRUCTION, which is the whole reason it is safe here.
// It removes work whose output the clip was already discarding; it never
// changes which region is presented, and under the round-robin it cannot.

// → re_cull.md#extent
// TWO RADII, AND THE NUMBER IS NOT INVENTED. The widest thing drawn around a
// body's centre is the billboard: re_dot-atlas bakes at span = radius x 4
// centred on cx/cy, so the sprite reaches exactly 2 x radius. The aura is
// smaller (1.6, or 1.76 on the gradient fallback), so the sprite governs.
//
// This is also a STATED ASSUMPTION rather than a proof: a body deformed past
// 2 x radius would already be truncated by its own bake, so the engine has
// assumed this bound since billboards existed. On the drawNormal path it is
// an assumption and not a truncation, which is what SCREEN_MARGIN_PX is for.
export const RADIUS_SPAN = 2;

// → re_cull.md#margin
// FORTY CSS PIXELS, DELIBERATELY GENEROUS. It covers the burn stroke's
// shadowBlur (up to 15 + 20), the particle radius, and the ash and sparkle
// overlays — none of which scale with camera zoom the way world units do,
// because a blur is applied in output space and not in the transform.
//
// THE ASYMMETRY IS THE DESIGN. A body included that touches nothing costs one
// wasted visit and the clip discards it. A body excluded that would have
// touched one pixel leaves a hole that nothing ever repaints — and under a
// 64-region cycle that hole is on screen for a second. Bias outward, always.
export const SCREEN_MARGIN_PX = 40;

// → re_cull.md#box
// CSS pixels, the same unit Partial.rect speaks, so the two can be compared
// without a conversion anybody has to remember.
export function bodyScreenBox(body, cam, w, h) {
  const r  = (Number(body.radius) || 0) * RADIUS_SPAN;
  const sx = (body.cx - cam.x) * cam.zoom + w / 2;
  const sy = (body.cy - cam.y) * cam.zoom + h / 2;
  const rad = r * cam.zoom + SCREEN_MARGIN_PX;
  return { x0: sx - rad, y0: sy - rad, x1: sx + rad, y1: sy + rad };
}

// → re_cull.md#hit
// TOUCHING COUNTS. A box that shares only an edge with the region is kept —
// a half-pixel of antialiasing lands on that edge, and the seam rounding in
// re_partial already overlaps neighbours by a pixel for the same reason.
export function boxHitsRect(box, r) {
  return !(box.x1 < r.x || box.x0 > r.x + r.w ||
           box.y1 < r.y || box.y0 > r.y + r.h);
}

export const BodyCull = {
  tested: 0,
  drawn:  0,
  skipped: 0,

  reset() { this.tested = 0; this.drawn = 0; this.skipped = 0; },

  // → re_cull.md#shoulddraw
  // A NULL LIST IS NOT A SMALL ONE. With partial refresh off this must be the
  // loop that existed before this file, so the answer is yes without any
  // arithmetic at all — not yes via a full-screen rect that happens to match.
  shouldDraw(body, regions, cam, w, h) {
    if (!regions || !regions.length) return true;
    this.tested++;
    const box = bodyScreenBox(body, cam, w, h);
    // ANY REGION IS ENOUGH. A body straddling two of the beat's rects must be
    // drawn once, not once per rect — the union clip already decides which of
    // its pixels survive.
    let hit = false;
    for (let i = 0; i < regions.length; i++) {
      if (boxHitsRect(box, regions[i])) { hit = true; break; }
    }
    if (hit) this.drawn++; else this.skipped++;
    return hit;
  },

  get debugInfo() {
    return {
      tested:  this.tested,
      drawn:   this.drawn,
      skipped: this.skipped,
      // Node and arithmetic. What a skip SAVES is a hull build and a particle
      // walk, and neither has been timed on the device.
      saves:   'visits skipped — cost UNMEASURED',
    };
  }
};

// → re_cull.md#handle
if (typeof window !== 'undefined') window._BodyCull = BodyCull;
