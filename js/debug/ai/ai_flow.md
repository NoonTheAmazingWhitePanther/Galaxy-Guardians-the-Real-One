# ai_flow — THE `flow` VERB

## file
The frame's route, its verdict, and what to do about it. A part of `AiConsole`,
assembled by the barrel in `de_ai-console.js`.

## why
`tree` already prints the top N labels by average and it is a good reading. It is
also a **leaderboard**, and a leaderboard answers *what is biggest* when the
question is *why did the frame not finish*. Those are different questions, and the
second needs the **route** — the order the frame takes, what it skipped, and how
the parts add up against the window.

Reads `FlowModel.snapshot` — **the same snapshot the Flow page draws.** Not a
second reading of the same signal: `ru_08`, one producer per signature. If the
console and the page could disagree about the frame there would be no way to tell
which was lying, and the page's whole value is that it can be checked against the
Piano.

## route
`flow` — in **frame order**, not sorted by cost. A list sorted by size tells you
where the milliseconds are; a list in sequence tells you where *in the frame* they
are, and those lead to different fixes.

Three columns that matter: **MS/FRAME**, **PER CALL**, **RATE**. They differ, and
the difference is the point. `physics.tick` at 1.9 ms per call and 4× per frame
costs 7.6 ms — under a per-call reading it would rank fourth instead of second.

`flow all` also lists the steps the frame skipped. Absent and silent are spelled
differently and **neither is spelled `0.00`**. Same distinction the painter draws,
carried into text, because text is what gets pasted into a bug report.

## why (subcommand)
`flow why` — the sentence, the arithmetic, then what to try. Three sections and no
fourth: a verdict arriving with six suggestions has not decided anything.

`need` is what must come off the named box for the frame to **fit** — not to be
fast. A target that can be hit.

It says when the largest box **is not enough on its own**: spread, not one box, and
the step could go to zero with the frame still over. It also discounts steps that
already run less than every frame — gating them harder buys less than the per-call
figure suggests.

It refuses to name anything when the frame fits.

## ask
`flow ask` — everything above is arithmetic on measurements this app took, and
arithmetic runs out exactly where a fix begins: **nothing here knows why `drawAll`
costs what it costs.** Rather than guess — and a guess in this window is
indistinguishable from a reading — it builds the paste block: verdict, window,
frame count, the full route with addresses, and the device.

The block names the device and states that the instrument which produced it is in
its own list as `debug.flowGraph`.

A conditions table would be better and is filed as **T.2**. Until it exists,
handing over numbers and addresses beats inventing a cause.

## unverified
The verb has never run on the POCO. `flow-verb` is on the check list. The
cross-check that matters is `flow-stall-agrees-with-piano`: the box named here
must be the row the Piano tops. **Two witnesses or neither is quotable.**
