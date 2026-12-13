# The knob that changed nothing

*2026-08-11 · 1.009 · unbuilt bets and one built one*

`screenTargetFps` shipped, sat in `gv_knobs.js`, had a slider, had chips, had
a label, had a `debugInfo` line — and was read by nothing. The Piano wrote it.
`ScreenGov.targetFps` read it back. `ScreenGov.label` printed it.
`RenderPulse.baseHz` and `RenderGov.BASE` both quietly used the *real* rate.

Three surfaces agreeing with each other, and no consumer.

This is the same failure `tp_gui.md` already names as PICTURE: *renderMode has
a knob, a button, a row and a verb all agreeing, and no renderer reads it.* It
happened again, in a different file, and it took a grep to find — not a gate,
not a test, not a reading. A grep.

**The shape of it: a knob is not wired by having a UI. It is wired by having a
reader.** Everything upstream of the reader can be complete and consistent and
still mean nothing, and consistency is exactly what makes it invisible. A knob
that were half-built would look broken. This looked finished.

The honest form of the check is not "does the knob exist" but "name the module
that reads it." `sweep` finds dead knobs by measuring whether moving them
changes a number. That works on a device and only on a device. In Node the
question is answerable statically, cheaply, and it is not being asked.

---

## The one that was actually a bet, and lost

`de_fps-piano` was baked in 1.007. The 1.008 split rewrote it into fourteen
modules **without the bake**, and `check-bake`'s section asserting the bake was
**deleted** rather than repaired.

Nine artifacts then reported `check-bake` 9 PASS / 0 FAIL.

Every one of those greens was true about the seven things it still checked and
silent about the eighth. The number went *up* in confidence terms — 9/0 reads
cleaner than 13/5 — while the coverage went down. A gate deleted because it
failed does not report as a gap. It reports as a pass.

`ru_03` covers files: nothing is deleted, only archived. It does not cover
*sections*. This is the same law wanting a second clause: **a gate section may
be archived with its reason, never removed.** A failing gate is the artifact
telling you something. Removing it is answering the phone by cutting the line.

---

## The bet not taken: the GUI Bake

Noon's proposal: bake every segment of the interface, blit everything, remove
all draw ops, keep only `drawImage`. Idle GPUs, working CPUs, power conserved
forever.

The instinct is right about *what baking is for* and wrong about *what
`drawImage` costs.* `drawImage` is fill. And this project's own measurement
says the POCO is fill-bound at **zero planets** — at nothing to compute, the
compositor already dominates, and `renderScale` and `trailGlowDepth` are the
levers precisely because they are the fill levers.

So a full-window baked layer blitted every frame is the fill floor with extra
steps. It replaces work that was cheap with work that is the exact thing
already saturating.

The discipline that separates the two, and it is not a matter of degree:

> **Bake what is expensive per pixel, not what is merely numerous.**

240 font parses for numbers that never change → one small blit. Wins, hugely.
An `rgba()` string built per lit sub-slot per frame → a 64-entry table. Wins,
at zero bytes. A window-sized layer that was already just `fillRect` → loses.

The piano cell atlas sits on the wrong side of a different line: its variants
are unbounded. Every key may hold a distinct sub-slot pattern, times two live
states, times frames — and the live state flips constantly, so it cannot enter
a signature. A bake whose signature changes every frame is slower than no bake,
which is the first sentence of `check-bake.mjs`.

It could still be built, by capping distinct patterns and falling through to
the live path beyond the cap. Whether it pays is a fill question, and fill
questions are POCO questions.

The POCO has not voted in ten artifacts. Until it does, this stays a thought.
