# su_2026-08-06_0727 — GG442 · PirateHorse 1.015 → 1.021

*Level 6 · route: THE CLOSE · six artifacts, five of them cut mid-session to be run*

---

## THE HEADLINE

**Four controllers were built for the render mask, and the bot tests found six
defects that the POCO would never have shown.** Two of those defects were in
code that had already shipped — one of them four times.

The session's real product is not the controllers. It is that **every one of
the six was found by a check running in Node with no canvas, before the device
ever saw it**, and that three of the six were in the *checks themselves*.

---

## 1 · WHAT SHIPPED

| version | what |
|---|---|
| 1.016 | `qo_lane.js` — QueOps drains a SECOND time after the blit · `rp_adapt.js` — the ADAPT key |
| 1.017 | `rp_auto-m1.js` — AUTO M1, the one-key climber |
| 1.018 | `rp_red.js` — RED, targeted and immediate · footer goes to two rows |
| 1.019 | RED return spacing (`RED · 2 · 3 · 4`) · footer to three rows · M1 stability |
| 1.020 | `animTimebase` — two animation timebases · the frame reordered · three dead knobs declared |
| 1.021 | RED becomes a LAYER · one shared glow · `RenderPulse.maskRev` |

**The piano now reads in three rows, and the rows mean something:**

```
row 1   the hand      ALL  1/2  1/3  1/4      patterns you declare
row 2   the methods   ADAPT  M1                both write all 60 keys — exclusive
row 3   RED           RED  2  3  4             subtracts from whatever is above
```

---

## 2 · THE THREE METHODS, AND WHY THERE ARE THREE

They answer one question and are not interchangeable.

**ADAPT** reads `beatsMissed`, rounds it to a stride, rewrites all 60 keys.
Arrives in one step. Can only ever land on eight patterns — 60, 30, 20, 15, 12,
10, 9 or 8 keys. Nothing between exists.

**M1** walks ±1 from an averaged starvation rate, with a deadband. Reaches 43
keys, which ADAPT structurally cannot express. Slow and calm by design.

**RED** reads neither. It cuts the EXACT keys the pulse painted red, the same
frame, and fills one back — oldest dark first — every Nth clean paint.

**The distinction that matters is not speed. It is aim.** M1 removes a random
key; RED removes the key that failed. A mask is a PHASE relationship with the
workload — if a heavy job lands on beat 17 every second, beat 17 is the beat
that cannot paint, and removing beat 43 does nothing about it. M1 gets there by
random walk. RED goes straight at it.

**So if RED settles somewhere M1 never finds, the workload HAS a phase — and
that is a physics finding, not a rendering one.** It is the first device
question of the next session.

---

## 3 · SIX DEFECTS, FOUND BY THE CHECKS

### 3.1 · M1 read spacing as failure — caught in design, not code

`beatsMissed` counts beats consumed by the last painted frame. A SPARSE MASK
consumes beats on purpose: at stride 3 it reads 3 on a device missing nothing.
Feed that to a ±1 climber and it walks down forever, reading its own pattern as
failure. M1 reads STARVATION instead — an ON key whose beat passed dark.

### 3.2 · A window of 1 makes M1's deadband unreachable

One painted frame yields an INTEGER starvation count. Never 0.5. The
down-threshold sits at exactly 1.0, so a steady 0.5 device held, held, held,
then dropped a key the moment a 1-window came up. **The declared window set
`{1,3,5,7,10}` contains the one value that breaks the mechanism.**

First fix: a PHASE and a DECISION stop being the same thing — counts accumulate
and a verdict needs `MIN_PAINTS` frames behind it. Set to 3.

### 3.3 · MIN_PAINTS of 3 was still not enough

Measured across 1,800 verdicts at a steady rate of 0.5:

| window | spurious steps |
|---:|---|
| 1 | **7 / 15** |
| 3 | 0 / 457 |
| 5 | 0 / 430 |
| 7 | 0 / 444 |
| 10 | 0 / 454 |

**Every instability came from the window of 1**, for two reasons. The random
window randomised SIZE but never POSITION — sampling always began at the first
paint after the phase boundary, so a 1-window read the same point of the
workload cycle every time (fixed: a random head-skip). And beneath that,
arithmetic: three samples of a coin that lands starved half the time come up
all-starved 12.5% of the time. No sampling trick fixes that; only more samples
do. `MIN_PAINTS 3 → 5` gives **0 in 1,800**, costing 1.54 phases per verdict
instead of 1.00.

### 3.4 · RED read "unobservable" as "clean" — twice, in mirror

The 240-beat cap correctly refuses to read a tab-away gap as starvation. The
first draft then fell through to the FILL branch because `starved === 0`, so
RED came back from a suspended tab and CLIMBED, on the strength of having
watched nothing. **Zero starvation seen and zero starvation possible are
different states; only one is evidence.**

The mirror: RenderPulse RE-ANCHORS its grid on an hz change (battery saver, a
monitor arriving) and the beat index runs BACKWARDS. A negative gap is a
restarted clock. Both now resync and move the mask in neither direction.

### 3.5 · THE DEAD KNOB — this one had shipped four times

`ManualOverrides.set()` opens `if (this[key] !== undefined)`. An UNDECLARED key
reads its AUTO default from `get()` forever and **swallows every write in
silence**. `queOpsPostLane` and `queOpsPostPadMs` were never declared in
`gv_knobs.js`.

**The post lane could not be switched on by anyone, in 1.016, 1.017, 1.018 or
1.019.** It shipped four times as a feature nobody could reach. Nothing threw.
No gate failed — `check-lane-adapt` asserted the DEFAULT was 0 and passed every
run, **because reading a default is precisely what a missing knob does best.**

Found only while wiring `animTimebase`, by a test that could not make CLOCK
mode engage. See law `K.1` below.

### 3.6 · TICK is panel-rate dependent, and always has been

`step` is frames-per-tick against an assumed 60 callbacks per second. On a
120Hz display every registered animation has been playing at **double speed**,
and in a throttled tab at half. Nothing measured it because nothing looked.
CLOCK does not have the fault by construction.

**Not an argument for flipping the default.** An argument for putting a
stopwatch next to `hz` on the panel before trusting either reading.

---

## 4 · AND THREE OF THE SIX WERE IN THE CHECKS

`check-auto-m1.mjs` was reported as **17 PASS / 0 FAIL** three times — after it
was built, in 1.017, and in 1.018. **It failed roughly 40% of runs and had since
it was written.** It was run once or twice each time, came up green, and green
was reported as fact.

| fault | what it was |
|---|---|
| clock origin | the harness fed times the controller had not started from, so the first tick of every phase closed a phase before a paint was sampled |
| decision identity | decisions were told apart by `at`, a rounded millisecond. Two blocks re-arming inside one ms collide. Product weakness too → `seq` |
| sample alignment | the harness re-phased in lockstep with what it sampled. **A harness aligned with its subject measures its own alignment** |

**And the claim itself was too weak to be a gate.** "No movement across 6
verdicts" passed 97 runs in 100 with a real 0.4% defect present. Six verdicts
catch a controller that oscillates and cannot catch one that slips rarely.

**Every gate line in this project is now stated as N CONSECUTIVE RUNS.**

---

## 5 · THE FRAME, REORDERED

```
        opsLedger · resetAll · queops.tick        ← WORK ONLY, in front of the draw
        mark('queops')
        governors · physics · camera · input · data
        ┌ if (_drawNow) markRendered → render.* → domPaint     THE BLIT
        └ mark('render')
        anim.tick                                  ← moved here from the top
        queops.post                                ← the second opening
        mark('post')                               ← NEW
        exportSample · endFrame()                  ← THE VERDICT
```

**anim before post, deliberately.** AnimOps has a proven fixed cost and cannot
overrun; the post lane is opportunistic and budgets live from `_frameStart`.
Anim-first is the only order in which the two agree about how much beat is left.

**`mark('post')` because the region could not be blamed.** The ledger picks the
largest entry in `_phases`, and `_phases` is written ONLY by `mark()`. The last
mark was `'render'` — so everything after the blit was not landing in `other`,
it was **never a candidate at all.** Moving work across the blit without this
would move it out of the ledger's sight.

---

## 6 · RED AS A LAYER

ADAPT and M1 stay exclusive with EACH OTHER — both are methods, both write all
60 keys. RED is not a method. It subtracts, so it composes with either, and
with the hand.

**What makes it safe: the receipt is relative to the base it was taken from.**
The moment a method rewrites the board, RED's receipt describes a board that no
longer exists, and restoring against the NEW base would switch on keys that
method deliberately turned off — RED undoing the thing it assists.

So `RenderPulse.maskRev` counts real mask changes, and RED **drops its receipt**
whenever a foreign write lands. It does not argue, merge, or reconcile two
intentions. `released` counts it: high and rising means RED is layered over
something that rewrites constantly and the two are working against each other.

---

## 7 · THE GATES AT CLOSE

```
check-red             48 PASS · 0 FAIL   x30 consecutive runs
check-lane-adapt      35 PASS · 0 FAIL   x30
check-animops         28 PASS · 0 FAIL   x5
check-auto-m1         20 PASS · 0 FAIL   x30
check-free-names-ast  404 files · 0 free names · 0 parse failures
check-dropped-imports 173 files · 0 findings
check-boot-graph      6/6 entry graphs evaluate
```

---

## 8 · WHAT THIS SESSION DID NOT DO

**`ph_tick.js` is still 976 lines.** It was named P1 in the first message of
this session and never touched. Everything above is render-side; the measured
50% of the frame is still one file with four gravity paths in it.

**`co_render-pulse.js` crossed the gate — 392 → 420.** The first message of
this session said the next thing added there would force the split. Two things
were added (`lastPaintedBeat`, `maskRev`) and it was not split. That is a
deliberate deferral, not an oversight, and it is now the second structural job.

**No device run.** Every number in this document is from Node. The ZIPSTAMP
body is still 1.015's device export.

---

## 9 · FIRST THREE THINGS ON THE DEVICE

1. **Baseline.** Everything defaults to prior behaviour — post lane off, TICK
   timebase, no controller running. Confirm 1.021 measures like 1.015 before
   believing anything else in this file.
2. **`queOpsPostLane` → 1.** Possible for the first time. Read `opened %`
   before anything else; near zero means the frames have no spare remainder and
   the lane has nothing to work with, which is itself the finding.
3. **RED against M1 on the same load.** If RED settles where M1 never does,
   the workload has a phase — and the next session is a physics session.
