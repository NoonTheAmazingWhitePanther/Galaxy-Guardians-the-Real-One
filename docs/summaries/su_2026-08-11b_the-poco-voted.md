# 2026-08-11 — The POCO voted

*SuperHorsePirate 1.009 → 1.010 · ordinal 21010 · era 2*

One artifact, one bug, and the bug is mine. 1.009 shipped a rebake storm.
The device found it in one screenshot after ten artifacts of not being asked.

## What the screen said

**10 FPS.** A sun, a starfield, no planets. `DrawCallCounter 36 / 140`. And
the update feed stacked with the same line over and over:

```
STARS clamped → 24f @ 0.25 · 5.…
STARS clamped → 24f @ 0.25 · 5.…
STARS clamped → 24f @ 0.25 · 5.…
```

Noon's read was immediate and right: *the stars get clamped more than once a
frame — I bet there is no need for that.*

There was no need for any of it. The clamp was not the fault. The repetition
was the fault, and the clamp message was standing in front of it.

## The fault

The star atlas signature existed **twice**, as two byte-identical template
literals:

- `em_stars.js` built one to compare against
- `em_bake.js` built one to store after baking

In 1.008 they matched exactly, so it worked. 1.009 appended `bakeFrames` to
the **stored** copy and left the comparing copy reading the retired
`starFrames` knob.

From that moment the two could never be equal. Every frame: compare, miss,
rebake the entire multi-layer star atlas, store a signature the comparer will
reject again next frame. Forever.

`SunAtlas` has a THRASH guard for precisely this, and its failure text names
it: *two callers disagree about the key (§43).* The star field has no such
guard, which is why nothing announced it.

## Why no gate caught it, and why none could have

Both files parsed. Both imported. `check-free-names-ast` was clean —
`check-boot-graph` was 6/6 — `check-bake` was 15 PASS / 0 FAIL. Every gate was
telling the truth.

Two valid strings that are simply never equal is not a static property. It is
a *runtime relationship between two modules*, and the only instrument that can
see it is a running device.

**Ten artifacts of Node-green, and the first device reading found something
immediately.** That is the whole argument for `ru_01` in one screenshot.

## The fix, and why it is not a sync

The two copies were not made to agree. **One of them was deleted.**

`_starSigOf(width, height)` in `em_budget.js` is now the single producer;
`em_stars` compares with it and `em_bake` stores it. A third copy cannot drift
because there is nothing left to drift from. `em_stars.js` lost eight lines
and its now-unused `DEBUG_STATE` import.

The "clamped" log fires once per distinct verdict rather than once per rebake.
A message that repeats every frame reads as the thing it names instead of as a
symptom.

Verified: **120 signature reads → 1 distinct signature.** It settles after one
bake.

## What the reading also told us

The screenshot says `24f @ 0.25`. Under the repaired law the same device reads
`60f @ 0.25` — frames held at the effective rate, scale absorbing the byte
budget, which is `ru_08` working as written. The 24 was the old
frame-cutting path.

Worth naming separately: **scale 0.25 means the star field runs at quarter
resolution on the POCO.** That is the budget doing its job, but it had not
been stated out loud before.

`10 FPS` at 36/140 draw calls with no planets is **not explained** by this fix
and must not be assumed fixed by it. The storm was one cost. Whether it was
the only one is unmeasured.

## Rules

`ru_08_bake.md` gains **a signature has one producer, never two copies**, with
the corollary that a verdict is said once per verdict, not once per attempt.

## Gates

Three consecutive runs each:

| gate | |
|---|---|
| `check-bake` | 19 PASS · 0 FAIL *(§9 added)* |
| `check-free-names-ast` | 450 files · 0 free names · 0 parse failures |
| `check-boot-graph` | 6/6 entry graphs |

`check-bake` §9 is new and mutation-tested:

| mutation | result |
|---|---|
| rebuild the signature inline again | 17 PASS · 2 FAIL |
| revive the retired `starFrames` knob | 18 PASS · 1 FAIL |

It is a source read, not a run — it makes the disagreement impossible rather
than detecting it, which is the only form available to a static gate.

## Still unmeasured

- **10 FPS is unexplained.** One storm was removed. Nothing here proves it was
  the only one, and no reading has been taken since.
- The star field runs at scale 0.25 on the POCO. Never stated before now.
- `setSlots` still has no gate.
- `ax_ledger.list` still unappended — the session id is not known and is not
  invented (`ru_05`).
- `readme.md` and `to_todo.md` absent; the DOCS member must reach 21010 or the
  pair is UNPAIRED. **1.009's readme was not archived by this bump.**
