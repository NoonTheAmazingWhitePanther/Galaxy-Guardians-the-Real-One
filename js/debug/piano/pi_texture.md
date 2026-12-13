# pi_texture.js — the Texture Piano

The buffer clock. Whether sliding actually happens.

## file
**Sliding is built and nobody has checked that it runs.** `mn_loop` computes
`alpha = F._coastSteps`, `StateCache.getInterpolationData(alpha)` returns two
snapshots and a blend factor, and `TweenRenderer.applyTween` moves the bodies
between them before a single draw. State interpolation, not pixel blending — no
ghosting, no second surface, no double exposure. Shipping unmeasured.

**Two silent exits that look identical from outside:**

- `getInterpolationData()` returns `null` when the state buffer holds fewer than
  two snapshots. Nothing logs.
- `applyTween()` returns immediately when `alpha <= 0.001`, which is exactly
  what a sim that drains fully every frame produces.

In both cases the picture is **correct** and simply not slid. There is no
artefact to notice. The thing that would be visible is smoothness that was never
there to compare against.

**The third reading is the ring.** `Accumulator` is N offscreen canvases with a
head that advances on flip — 2 in FEEDBACK, `trailDepth` in RING. A head that
never moves is a single buffer wearing a ring's costume, and the fade chain then
reads its own last output forever.

## ring
120 draws.

## drew
`drew(alpha, hasInterp, head, bufs, mode)` — from `re_renderer.js`, after the
tween block, unconditional. Reads only what `DrawAll` already holds; it does not
reach into `Accumulator` or `StateCache` itself.

Flags: bit 0 interp present · bit 1 tween ran · bit 2 coasting (`alpha > 1`).

## held
Alpha in quarter buckets. **A distribution pinned at 0.00 is the finding** — the
tween is being called and returning every frame.

## reset
Clears the ring and the draw count.
