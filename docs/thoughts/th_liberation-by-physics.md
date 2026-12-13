# Liberation by Physics

Written 2026-08-13 · 1.016 · note — principle and direction, not yet a design

---

## 1 · Two ceilings, never competing

The decision, recorded: **both systems stay, and the user picks.**

- **A — the iteration ceiling.** `queOpsBudget`, 128 cost-points, unchanged.
  It stays because it is what every reading before today was taken against,
  and retiring it would make the whole ledger incomparable.
- **B — the millisecond ceiling.** `_fitBudgetMs()` = `RenderPulse.interval −
  queOpsPadMs`. 15.01ms inside a 16.667ms beat at 60Hz.

They must never both be authoritative in one frame. One selector, one live
answer, and the inactive one reports as OFF rather than as zero — a ceiling
reading zero is indistinguishable from a ceiling that did not run.

Under B the divisions follow the FPS Piano's frame boxes, as they already do
for the render mask. B is the competitive one: habitats bid for the most ops
they can fit inside a full or divided ms ceiling.

## 2 · Every habitat gets its own list

Six subjects exist already — physics, rendering, particles, logic, ai, audio.
Today they draw from one pool in one pass, first come first served, so the
order of arrival decides the frame.

Split into six lists and two things become possible that are not possible now:

- **Skipping is addressable.** You can drop a whole habitat for a frame and
  say so, instead of discovering it starved.
- **The iteration is uniform.** One list is one kind of work, so it batches
  the way a canvas path batches: begin once, walk, stroke once. The gain is
  not cleverness, it is *not paying the setup cost per item*.

And the measurement gets honest as a side effect. MsProbe labels a mixed pass
by whatever it was mostly doing. Six lists are six real labels.

## 3 · The delay is the point, not a cost

An op given a delay does not vanish — it moves to a later frame. Push far
enough forward and the scheduling horizon is no longer one frame but a full
second, divided the way the Piano is divided.

That is the mechanism that makes the whole thing adaptive rather than merely
throttled. **1000ms of schedulable space, cut by the same divisions already on
screen**, is a real budget to plan inside. One frame is not.

## 4 · The oil check — why the Post Process Buffer has to exist

The argument, stated plainly because it is the strongest one here:

A frame does not miss its deadline only because the code was slow. It misses
because the device is hot, because the battery is low, because RAM is tight,
because another process woke up, because the OS decided to index something.
**The same binary on the same phone produces different results at different
moments, and nothing in the engine currently notices.**

We check the oil in a car. Nobody checks it for the machine running the game.
So every performance claim made without that check is a claim about *one
moment on one device*, quoted as though it were a property of the code.

The PPB is where that check lands, because it is the only place that sees
every result and its deadline at once. It measures the reality rather than the
speculation: not *should this fit* but *did it, and by how much did it miss*.

**Honest limit, stated before it is discovered:** the engine can observe
symptoms — late landings, rising pads, deferral runs. It cannot see causes.
It cannot name a process, read a thermal sensor, or identify anything about
the system outside the tab. A late run means *something* is wrong at that
moment. Attributing it is a guess, and guesses do not go in the ledger.

## 5 · The equity premise

The name of this note is the reason the project targets a $100 phone.

The claim is not that a POCO C71 will out-render a workstation. It is that
**the quality of a simulation should not be gated on the price of a device**,
and that most of the distance between the two is spent, not required — on
work done every frame that changed nothing, on results drawn before anyone
could see them, on setup costs paid per item instead of per batch.

Physics is free. Arithmetic is free. What costs money is hardware that lets
you skip thinking about either. This engine is an argument that the thinking
is cheaper than the hardware, and it is only an argument as long as it keeps
measuring instead of asserting.

Nvidia is not the opponent. Waste is. That is a smaller and much more
winnable fight, and it is the one the ledger can actually score.

## 6 · Dedication

For 2Pac, who understood the constraint that runs through this whole file:
when the window is short you do not slow down and you do not simplify — you
raise the rate and keep every syllable. Density inside a fixed budget.

The engine is trying to do the same thing with a 16.667ms bar.

---

## 7 · What this note deliberately does not contain

Noon raised sanctions, monopoly, occupation, and racism in the message that
produced this note. They are not written here, and the reason is the project's
own law rather than squeamishness: **every section carries a stamp, and every
claim owes a verify.** A political argument in a design document has neither.
It cannot be measured, cannot be falsified by a run, and cannot be closed —
so it would sit in the index forever and make everything filed beside it look
like the same kind of statement.

The equity premise in §5 is here because it *is* checkable: it makes a
prediction about what a $100 phone can do, and the POCO votes on it every
session. That is the difference, and it is the only line being drawn.
