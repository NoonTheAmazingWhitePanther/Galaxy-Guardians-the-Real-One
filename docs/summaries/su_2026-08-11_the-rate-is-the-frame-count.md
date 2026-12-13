# 2026-08-11 — The rate is the frame count

*SuperHorsePirate 1.008 → 1.009 · ordinal 21009 · era 2*

One law, applied everywhere: **a baked animation owns one frame per beat of
the effective rate.** Written up as `ru_08_bake.md`. This file is what it cost
and what it caught.

## What shipped

**The screen row is real.** `screenTargetFps` was a dead knob — the Piano
wrote it, `ScreenGov` read it back, and nothing else in 450 modules touched
it. `RenderPulse.baseHz` and `RenderGov.BASE` both read the *real* rate. The
knob changed a label.

`ScreenGov.effectiveHz` = `min(real, target)` is now the one source. Above the
real rate the slider greys, the chips dim to 0.30, taps are true no-ops, and
the track says `COMING SOON` — oversampling above the panel is undecided, and
saying so is cheaper than pretending.

**`NOMINAL_HZ = 60` is gone from AnimOps.** `e.hz` was frozen at register time;
it is now a non-enumerable getter over `step × nominal`, and `tick()`
re-anchors every entry when the nominal moves, exactly as it already did on a
timebase change. Without that, capping mid-run jumps every clock-mode phase.

**The pulse mask follows the rate.** 60 slots became `slots = effectiveHz`,
arrays allocated once at `SLOT_CAP = 240` and never resized. One bar is now
one second at any rate, and the key index means "frame N of this second"
rather than an arbitrary slot. Every hardcoded 60 left `co_render-pulse.js`,
`rp_adapt`, `rp_auto-m1`, `rp_red` and nine piano modules.

**Frames stopped being what the budget decides.** `_framesFor` inverted: frames
are the rate, `fitPx = sqrt(shareBytes / 4·frames)`, and px absorbs. Same for
the star field, where the budget's `frames >>= 1` line was deleted outright —
halving frames is the skip the law forbids.

**One clock.** `graphBakeFrames`, `graphBakeFps` and `starFrames` retired. The
GRAPH BAKE droplist button now cycles `bakeFrameDiv` 1→2→3→4, which is the
declaration surface for owning fewer frames.

**The piano bake came back.** Stripped in the 1.008 rewrite. Key numbers are a
`Bake.layer` again — it was 60 `fillText` per frame then, and would have been
240 now. The inner sweep left its free-running 1000ms wall clock for
`bakeFrames` positions per second, and its per-sub-slot `rgba()` string became
a 64-entry table.

**The loading veil got two corners.** Ordinal bottom-left, `Paster.pct`
bottom-right. Both static HTML so they exist at the first paint and read `—`
and `0%` honestly if JS never runs. The Paster pushes — it is the only thing
that knows what arrived — guarded on change, so one write per percent.

## The bug the gates caught, and the one they did not

`check-free-names-ast` caught `mbPerFrame` referenced after I deleted the block
that defined it, plus `stripW` still sizing from the uncapped px. Valid syntax,
clean import graph, would have thrown the first time a graph baked.

It did **not** catch the resample. The first `setSlots` sampled by position:
survived 60→120, and collapsed 120→30 to **zero keys on**, because a 1-in-2
pattern sampled every fourth slot hits the same phase every time. Area methods
do not save it either — a majority vote on an exact half ties, so it reads 0%
or 100% depending on which way the tie breaks.

Caught by writing a throwaway script and looking. Not by a gate. **`setSlots`
still has no gate** — that is the honest hole in this artifact.

## Density, and why it is snapped

Resample now preserves the *count* and re-spreads it, because the pattern's
meaning is "draw 1 beat in 2," not "these particular slots."

That alone still drifted: 1-in-4 at 30 keys wants 7.5 keys, rounds to 8, and
never recovers — the ratio lives only in the mask, so each rounding compounds.
Snapping the resampled count to a clean divisor of the new slot count fixes it
for one cost of one step:

| | @60 | →30 | →60 | →120 | →60 | →30 | →60 |
|---|---|---|---|---|---|---|---|
| 1/2 | 50.0% | 50.0 | 50.0 | 50.0 | 50.0 | 50.0 | 50.0 |
| 1/3 | 33.3% | 33.3 | 33.3 | 33.3 | 33.3 | 33.3 | 33.3 |
| 1/4 | 25.0% | **33.3** | 33.3 | 33.3 | 33.3 | 33.3 | 33.3 |
| 1/5 | 20.0% | 20.0 | 20.0 | 20.0 | 20.0 | 20.0 | 20.0 |

1/4 snaps once, because 30 keys cannot express quarters, then holds forever.
The same reasoning retired the hardcoded `FIXED_PRESETS`: a preset earns a
button only when it divides cleanly. At 90 keys, `1/4` is 22.5 keys and is no
longer offered; `1/9`, `1/18` and `1/45` are.

## The gate that was deleted instead of repaired

`check-bake` section 7 asserted the Piano bakes a layer. The Piano was
rewritten without its bake, and the section was **deleted** rather than
repaired. Nine artifacts passed 9/0 with a hole in them.

Restored, and it asks a different question than the code does (P.6): not what
signature `fp_board` computes, but what the signature must *contain* for a
stale blit to be impossible. Mutation-tested — six mutations, one at a time,
each caught, each exactly one FAIL:

| mutation | result |
|---|---|
| rename the bake id | 14 PASS · 1 FAIL |
| build the layer, never blit it | 14 PASS · 1 FAIL |
| drop `KEYS` from the signature | 14 PASS · 1 FAIL |
| drop `dpr` from the signature | 14 PASS · 1 FAIL |
| drop `cell` from the signature | 14 PASS · 1 FAIL |
| reintroduce one live label | 14 PASS · 1 FAIL |

Section 7 is a **source read, not a run**, and its own coverage line now says
so. A gate removed because it failed is not a gate.

`fi_anim`'s tentacle claim got the same treatment: it asserted
`step === frames/loopTicks`, which is the atlas's own formula. It now asks how
many **seconds** a loop lasts. Measured 1.600 s at 30, 60 and 120 — the loop
is rate-invariant, which it was not before.

## Gates

Three consecutive runs each:

| gate | |
|---|---|
| `check-bake` | 15 PASS · 0 FAIL *(was 9 — section 7 restored)* |
| `check-free-names-ast` | 450 files · 0 free names · 0 parse failures |
| `check-boot-graph` | 6/6 entry graphs |
| `check-animops` | 28 PASS · 0 FAIL |
| `check-red` | 48 PASS · 0 FAIL |
| `check-auto-m1` | 20 PASS · 0 FAIL |
| `check-lane-adapt` | 35 PASS · 0 FAIL |

`check-governor-surface` is **UNKNOWN**: it wants a pre-split original at
`/tmp/orig_governor.mjs` that is not in this checkout. Pre-existing, unrelated
to this work, and one of the eight tools that needs both repos.

## What is unmeasured, stated plainly

- **The POCO has not voted. Ten artifacts.** Every figure here is Node or
  arithmetic — including the whole px-absorbs table.
- `setSlots` has no gate.
- Flare and ray sweep durations **will look different**. Their old values fell
  out of the byte budget; they are now authored and rate-invariant. Correct,
  not identical.
- The cell atlas was not built. Its variant count is unbounded — every key can
  hold a distinct sub-slot pattern, times two live states, times frames, and
  the state flips constantly so it cannot enter a signature. The colour table
  takes most of the win at zero memory.
- Low-Hz power saving remains an unverified hypothesis. Nothing here tested it.

## Not done, and deliberately

Noon asked for a first-run per-device preference pass. Stopped before building
it: `co_prefs-store.js`, `pr_prefs.js` and `ui_warmup-flow.js` already occupy
that space, and a measurement pass writing preferences is a *machine* write —
which the ORIGIN LAW says must not persist. That is a collision with a standing
law, not a detail, and it needs a ruling before code.

`readme.md` and `to_todo.md` are absent from this checkout — they live in the
docs repo (`ru_07`). `bump-version.mjs` said so loudly. **1.008's readme was
not archived by this bump; it must be bumped in the docs repo too.**
