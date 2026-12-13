# The instrument was in the experiment
*1.021 → 1.022 · ordinal 21022 · 2026-08-16*

## Where it started

With `hello`, on the POCO, at last — first on the list for three artifacts and
finally run. **THE CEILING IS ZERO.** At full raw the device holds no load at its
own refresh, so stage 3 was skipped: turning knobs on an empty stage files live
wiring as dead.

That was not a broken run. `to_todo` had predicted it at 1.020 in those words —
*expect the ceiling to be ZERO at 90Hz full raw; that is an answer* — and it
read zero. The first time this project predicted a device result before seeing
it.

Noon's next question set the whole session: **what does an empty stage cost, and
how much of that is chrome rather than physics.**

## THE BANDS DID NOT SUM

`bands` reported, on an empty world:

    lag 23.87 + js 21.02 + gap 22.48  =  67.37ms
    period                            =  48.32ms      139.4%

Per frame the identity is exact and needs no clock assumption: `gap + lag + js`
telescopes to `exit(N) - exit(N-1)`, `t` cancels, and EMA is linear — so those
three means **must** equal the mean frame interval. They were 19.05ms apart.

The ring dump was built to name which of the four was wrong. It is read-only and
one synchronous pass, so no frame can interleave with it and ru_01 holds.

**A fault in the verdict, caught by the gate and not by me.** The first draft
judged the identity on median |resid| per row. That is wrong: `period` is
measured t-to-t while the sum tiles exit-to-exit, so every row carries its own
jitter delta and **a per-row residual of zero is not expected**. A synthetic
*clean* stream reads median 0.39ms with 13 rows over 1ms — that verdict would
have called a healthy probe broken. Only the mean telescopes. Rewritten before
shipping; mutation-tested at endFrame-missed-1-in-4 and a 5ms clock skew, both
failing correctly, holding under jitter twice the frame period.

**IDENTITY HOLDS — mean resid 0.09ms against ±1.00.** The timestamps were sound.
`gap = t - _lastExit` was not lying and `W.VSYNC-NEGATIVE` was not the culprit.

The fault was the EMA. Per frame the residual is jitter; over a flat window those
deltas cancel; under exponential weighting they do not, because a stall near the
read moment stays weighted while its partner has decayed. Measured twice on the
same code, same device, half an hour apart: **139.4%, then 102.9%.** The EMA is
also biased *low* on a skewed distribution — 23.93ms against a true 29.45ms,
about 20%. Every frame figure ever quoted from `bands` carried that bias.

`bands` now headlines the ring mean. The EMA line stays printed underneath,
labelled, because deleting it would make every earlier reading incomparable with
nothing on the page to say why.

## 60Hz IN WEBVIEW, 90Hz IN CHROME, ON THE SAME GLASS

The worst-12 table showed every period an integer multiple of 16.67ms — and
16.6ms and 50.0ms cannot be produced by an 11.11ms beat. That was a biased
sample, so the histogram was built to read **all 120 rows**.

**The degeneracy is the whole difficulty.** Any beat divides everything a larger
beat divides, so best-fit alone always elects the fastest candidate. The rule is
*the largest beat that still fits*. Gated against known-truth streams: true 60
elects 60, true 90 elects 90, true 120 elects 120, noise elects nothing, and a
stream of only 33.3ms elects 30 — correct, because it cannot distinguish
90-tripled from 30-single and does not pretend to.

    WebView    60Hz miss 0.06ms  0/120     90Hz miss 2.96ms  63/120
    Chrome     90Hz miss 0.05ms  0/120     60Hz miss 4.32ms  93/120

Same detector, same glass, opposite verdicts. **The panel is 90Hz and Android
WebView was presenting it at 60.** `W.WEBVIEW` promoted from a suspicion carried
across artifacts to a measurement with a number on it.

## THE CONSOLE WAS IN THE RING

Three runs carried single frames of `js` at 170.4, 155.5 and 151.6ms on an
**empty** world. Two spikes, two commands, 400ms apart, inside a four-second
window: 326ms of 924ms total — **35% of all our JavaScript was the console
printing its own report into the frame that was measuring it.**

The test cost nothing: wait five seconds, run `bands raw` alone, not in a list.

    worst js   170.4ms  ->  7.1ms
    js mean      7.70   ->  5.21ms
    period      33.34   ->  24.59ms

Gone completely, no code changed. **ru_01's fourth appearance, and the first
caught in the act rather than reconstructed afterwards.** Every `js` figure
quoted earlier in the session is void, including the 21.02ms the 48.32ms empty
world was built on. This reaches back across every list-run reading in the
record.

The long tail went with it: the histogram collapsed from nine buckets to two,
×1 sixty-three times and ×2 fifty-seven — a clean binary alternation, the app
failing to hold one beat almost exactly half the time, every miss costing
exactly one beat.

## THE EMPTY WORLD IS NOT OURS

Measured clean, in Chrome, at 90Hz:

    period   25.65ms   39.0fps
    js        3.88ms   15%
    lag       5.09ms
    gap      16.71ms   65%   after our exit — compositor and GPU

**85% of an empty frame is outside our code.** We finish in under four
milliseconds and then wait sixteen. `W.PRESENTER` recorded 61% outside every
timer we own; on a clean instrument with nothing to draw it is 85%.

Going 60Hz → 90Hz bought nothing: the total stayed at ~25ms while the split
moved, lag halving and every millisecond of it reappearing in `gap`. One fixed
cost, accounted at different points relative to the rAF timestamp — not two
problems.

**The honest budget.** A 30fps target allows 33.33ms; the empty stage takes
25.65 of it, leaving **7.7ms for all physics and all drawing.** At the measured
3.06µs per particle that is roughly 40 bodies, assuming rendering is free. The
struck model promised 160 at 30.

## THE ARITHMETIC NOBODY HAD WRITTEN DOWN

A rate divides a panel evenly **iff** `panel / rate` is a whole number.

    60Hz    5 6 10 12 15 20 30 60
    90Hz    5 6 9 10 15 18 30 45 90
    120Hz   5 6 8 10 12 15 20 24 30 40 60 120

**Common to all three: 5, 6, 10, 15, 30** — the rates that need no ruling about
which panel the person holding the phone happens to own, and the set that
carries the e-paper targets. `WGUI60` asked for 60 on 90Hz glass, where
`90/60 = 1.5`, which is precisely the ×1/×2 alternation measured all session.
The bracket is retired by arithmetic, not by opinion.

## THE LIMITS THAT WERE OURS

Noon asked whether the POCO is harnessed — a 120Hz-marketed panel offering 60
and 90 in Android settings, Chrome stopping at 90. The sweep cannot answer that:
every period it reads comes from the rAF timestamp, downstream of the
compositor, so a vendor cap is upstream of every clock we own. It measures
**reach**, not capability, and says so in its own report.

But three limits found this session were **ours**:

- `fp_screen.js` — `setScreenHz` did `Math.min(realHz(), clampHz(v))`. The Piano
  refused to request any rate above the detected panel: a hard refusal built on
  a soft guess, since `realHz` is the same inference that said 60 in WebView and
  90 in Chrome.
- `fp_actions.js` — `if (isOverReal(v)) return;`, a silent tap refusal with no
  feedback, on exactly the keys worth pressing.
- `fp_screen.js` — `realHz` returned `clampHz(ScreenGov.hz)`, **crushing any
  panel to 240**. A 480, 720 or 1300Hz screen was being reported as 240: the
  ladder's top mistaken for a fact about glass.

All three removed. `panelHz()` reads the panel with no upper clamp;
`sliderTop()` returns whichever is higher, ladder or panel.

## ∞ IS A FINITE NUMBER

One key, beside AUTO, not in the ladder — a mode inside the rate strip would be
reachable by a slider drag.

`Infinity` was the obvious sentinel and is disqualified: `co_prefs-store`
persists hand-set knobs through `JSON.stringify`, which writes `Infinity` as
`null`. The next boot reads null, `effectiveHz` becomes `Math.min(panel, null)`
= **0**, and every rate in the app is poisoned permanently across restarts —
the fault THE ONE WAY exists to prevent. A plain integer survives structured
clone **and** JSON alike, which ru_04 will need at a worker boundary.

`SCREEN_UNCAPPED = 1000000`. Gated across seven panels — 60, 90, 120, 240, 480,
720, 1300 — three consecutive runs: panel never crushed, slider reaches the
panel, slider never returns the sentinel, uncapped always resolves to the glass,
and the JSON round trip proves both that the finite sentinel survives and that
`Infinity` would have poisoned it.

**AUTO is not UNCAPPED**, which is the only reason the key earns its place. AUTO
leaves the knob machine-writable and a tuner can *lower* it — `ai_prime` refuses
whole runs when it catches that. `∞` is manual and pinned above every panel.

## What shipped

`rings()` and `ringMeans()` on VsyncProbe. `bands` on the ring mean with the EMA
kept visible. `bands raw` with the identity test and the period histogram.
`rates`, the silent sweep, declared `STATE` in the planner and needing no bodies.
The Piano's three clamps removed and the `∞` key added, with the header reading
`120>90 VIRTUAL` and `90 Hz ∞ UNCAPPED` so no press is ever silently ignored.

Three siblings written that had never existed — `de_vsync-probe.md`,
`de_ai-plan.md`, `ai_world.md`. `js/debug/ai/` still holds ~24 modules with no
sibling at all.

## What did not happen

`rates` has never been run. `∞` has never been pressed. Neither shell has a
second confirming reading, so 60-versus-90 rests on one run each. `BootVeil`,
`co_post-buffer`, `he_sweep` and the dirty map all stood still, and
`check-free-names-ast.mjs` and `check-dropped-imports.mjs` both crashed rather
than failed when run at close — V.1 confirming itself on the way out.
