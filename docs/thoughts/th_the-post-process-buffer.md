# The Post Process Buffer

Written 2026-08-13 · 1.016 · thought, not yet a design

## The idea, as stated

Every result the engine produces — an image, a line of text, a sound — is a
result. Today each one finds its own way to the screen: the accumulator blits,
a panel draws itself, the console prints, a badge lights. Nothing sits between
the producing and the presenting, so nothing can say *when* a result is allowed
to land, and nothing can say *whether it landed in time*.

The Post Process Buffer is that seat. **It always fetches, never sends.** A
producer marks a result ready; the PPB decides which frame it appears on, and
prints what it decided. Together the results play in time. Separately they are
each already correct and each already early or late.

## What is already true, and must not be re-invented

Three of the four pieces exist.

- **The beat exists.** `RenderPulse.presentHz === slots === ScreenGov.effectiveHz`,
  and `interval = 1000/presentHz`. The deadline the PPB would enforce is
  already computed, already shared, already honest about jitter through
  `_beatAt(t)`'s half-vsync tolerance.
- **The ms budget exists.** QueOps spends *measured milliseconds*, never
  operation counts, against a hard 12ms ceiling, in two lanes because a frame
  does not end at the blit. The PPB is QueOps' twin on the output side and
  should borrow its cost ledger wholesale, not grow a second one.
- **The second buffer exists.** `re_partial.md#regions` settles it: the
  destination canvas retains its pixels between frames, so the pair is the
  accumulator's stage plus the screen. A third full-screen surface buys nothing
  a sub-rect does not already give.

The fourth piece — a single place that knows *every* kind of result and the
deadline each one is racing — does not exist. That is the whole of the PPB and
it should be the whole of the PPB.

## The correction the idea needs

The proposal says *an Adapt for each panel, each manual, each section*.

That is the exact fault `rp_checkup.js` was written to close: one clamped hz,
one `due()` check, **so ADAPT, M1 and RED cannot each invent their own clock**.
Thirty adapters with thirty clocks is thirty instruments, and `ru_01` says the
instrument must not change the experiment. The measurement cost of asking
thirty presenters how they are doing is paid every frame forever — a floor, and
`CLAUDE.md` §6 says fix floors.

**One adapter, many registrants.** A panel does not adapt. A panel *declares a
deadline and a cost*, and the one adapter decides. That keeps the smooth-factor
claim checkable, because there is one number to check.

Likewise: the proposal says the system owns its own accumulator and governor,
and the screen refresh owns another. Two accumulators is 3.93 MB each at
360×682 dpr 2 and the trail chain then has two heads that must agree — the same
class of bug that deleted trails outright when the head turned every beat. **One
accumulator, two schedules** is the same idea without the second surface.

## Memory

At the reference viewport, 360×682 CSS at dpr 2 → 720×1364 device px.

| thing | bytes | note |
|---|---|---|
| one full-screen buffer | 3.93 MB | what a third canvas would cost |
| accumulator today, FEEDBACK | 7.86 MB | 2 buffers, already declared |
| PPB as a scheduler | ~4 KB | 64-entry ring × ~64 B |
| PPB as a canvas | +3.93 MB | and one more full-screen blit per frame |

**The scheduler costs four kilobytes. The canvas costs four megabytes and a
full-screen blit.** That blit is the exact cost partial refresh exists to avoid.
So the PPB is a ledger and a gate, and the pixels stay where they are.

Text and sound results are hundreds of bytes each. They are free and they are
the half of the idea nothing currently serves at all.

## Speed

If it stays a scheduler, per frame it is: one `performance.now()` already taken
by `pt_phase`, one Map lookup per registrant, one comparison. At ~30
registrants that is arithmetic, not work.

**But the figure is UNKNOWN until the POCO says otherwise.** Node proves the
code loads. The number that matters is whether `render.drawAll.*` moves at all
with the PPB in the path at 0, 85 and 140 bodies — which is `ms-0`, `ms-85`,
`ms-140`, already recipes, already runnable.

The honest risk, stated before it is discovered: a gate that never blocks
anything is a gate that cannot fail, and `CLAUDE.md` §5 says that proves
nothing. The PPB must be able to *defer* a result and must print when it did,
or it is a decoration.

## The text output is the feature

The proposal asks for a text result so the thing can be verified. That is not a
debug extra, it is the shipping condition. A PPB that cannot answer

    kind · registrant · deadline · landed at · late by · deferred count

is unfalsifiable. The same line makes the whole thing checkable in Node and
readable on the phone, and it is the only reason the claim "smooth" would ever
be more than a feeling.

## What this is not

It is not frame skipping moved. `RenderGov.frameSkip` decides whether a frame
is drawn; the PPB decides whether a *finished result* is shown on the frame
that was drawn. Those are different questions and joining them would put the
skip decision downstream of its own consequence.
