# ru_08 — THE BAKE LAW

Open this before changing any frame count, atlas size or animation clock.

---

## The law

**A baked animation owns one frame per beat of the effective rate.**

`ScreenGov.bakeFrames` is the only place that number comes from. It is
`effectiveHz / bakeFrameDiv`, and `effectiveHz` is `min(real, target)` — the
cap when a cap is set below the panel, the panel otherwise.

Every frame is therefore presented exactly once. Nothing is skipped inside an
animation, because a skipped frame inside a loop looks worse than a coarser
loop that lands on every beat.

## What gives way

Frames do not. When a bake will not fit its byte budget, **pixels give way**:

```
fitPx = sqrt(shareBytes / (4 * frames))
```

`em_budget.md` already said the knobs are the wish and the byte budget is the
answer. What changed in 1.009 is which variable absorbs the overflow. It used
to be frames — which is the skip this law exists to forbid.

Measured against the shipped 6144 KB sun budget:

| rate | frames | flares / rays px | total |
|---|---|---|---|
| 30 · div 1 | 30 | 119 | 5.7 MB |
| 60 · div 1 | 60 | 84 | 5.9 MB |
| 60 · div 2 | 30 | 119 | 5.7 MB |
| 120 · div 1 | 120 | 59 | 5.9 MB |

## Fewer frames is declared, never adapted

`bakeFrameDiv` (1–4) is the only way to own fewer frames. A human sets it. No
budget, governor or safety loop may reach for it — those may only take pixels.

The divisor buys resolution back: `div 2` returns flares from 84px to 119px.

## The rate belongs in every signature

A bake keyed without the rate blits a stale atlas the moment a cap changes.
Current sites and their keys:

| site | key carries |
|---|---|
| `SunAtlas` | `_keyOf` + `bakeFrames` |
| star field | `_starSig` + `bakeFrames` |
| `GraphBake` | `frames` (which *is* the rate) × `px` |
| piano keys | `KEYS \| cols \| rows \| cell \| gap \| dpr` |

## Duration is rate-invariant, and that is the test

A loop authored at 1.6 s must last 1.6 s at 30, 60 and 120 Hz. Since frames
and hz both scale with the rate, `frames / step / rate` is constant — so the
honest gate asks for **seconds**, not for a step ratio. `fi_anim.js` does.

Before 1.009 the sun's flare and ray durations fell out of the byte budget.
They were a budget accident, not an authored value.

## Bake what is expensive per pixel, not what is merely numerous

`drawImage` is fill, and on the POCO fill is already the floor at zero
planets. Baking wins when it replaces path, text or gradient work with a
**small** blit. It loses when it replaces cheap work with a **large** one.

- Good: 240 `fillText` calls for numbers that never change → one small blit.
- Good: an `rgba()` string built per lit sub-slot per frame → a 64-entry table.
- Not proven: a full-window layer blitted every frame. That is the fill floor
  with extra steps, and no device has voted on it.

## A signature has one producer, never two copies

**Identical is not shared.** The star signature existed twice as byte-identical
template literals — one in `em_stars.js` to compare against, one in
`em_bake.js` to store. It worked for as long as nobody edited either.

1.009 edited the stored copy alone. They could then never match, so the whole
atlas rebaked **every frame**, and the "clamped" log printed the symptom
loudly enough to hide the disease. The POCO read **10 fps**.

No Node gate caught it and none could have: both files parsed, both imported,
both signatures were valid strings that were simply never equal. Only the
device showed it.

`SunAtlas` has a THRASH guard for exactly this and names it §43 — *two callers
disagree about the key*. The star field had none. The rule is therefore not
"guard it" but **make the disagreement impossible**: one named producer,
every caller routed through it. `_starSigOf()` in `em_budget.js` is that
producer. `check-bake` §9 holds it.

A corollary, because the log made this harder to see: **say a verdict once per
verdict, not once per attempt.** A message that repeats every frame reads as
the thing it names rather than as the storm it is a symptom of.

## Retired by this law

`graphBakeFrames`, `graphBakeFps`, `starFrames`. One clock, and it is the
screen's. The `while (frames > 1) frames >>= 1` line in `_starBudget` is gone;
scale absorbs alone.
