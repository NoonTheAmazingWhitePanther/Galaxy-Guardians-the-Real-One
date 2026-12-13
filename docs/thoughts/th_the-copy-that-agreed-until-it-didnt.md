# The copy that agreed until it didn't

*2026-08-11 · 1.010 · what a green gate cannot see*

Two template literals, in two files, byte for byte the same:

```
`${rMin}|${rMax}|${total}|${frames}|${layers}|${width}x${height}|${dpr}`
```

One built it to compare. One built it to store. They agreed for as long as
nobody touched either, and the agreement was invisible because there was
nothing to see — no shared constant, no import, no name. Just the same string
arrived at twice.

Then one was edited. Not carelessly: deliberately, correctly, for a good
reason, as part of a law that says the rate must live in every bake signature.
The edit was right. The *duplicate* was the bug, and it had been the bug since
before the edit — it was simply not yet expressed.

**A duplicate is a bug with a delay on it.** The same shape as a free
variable, which `check-free-names-ast` describes as *a ReferenceError with a
delay on it — valid syntax, survives a parse, survives an import graph, and
throws the first time that line is reached.* This survived all three too, and
never threw at all. It just quietly rebuilt a multi-layer canvas atlas sixty
times a second.

---

## The gate that could not exist

Every gate passed. `check-free-names-ast`: 450 files, zero free names.
`check-boot-graph`: 6/6. `check-bake`: 15 PASS, 0 FAIL. None of them lied.

What was wrong was not a property of either file. It was a *relationship*
between two of them, expressed only when both ran, in order, against the same
state. Statically, the code says: build a string here, build a string there,
compare them. Both strings are well-formed. Whether they are ever equal is a
question about the world.

There is a class of fault here worth naming, because this project keeps
meeting it in different costumes:

- `SunGravMap.update()` behind `if (_probe)` — turning the instrument on
  changed which path the physics ran.
- `queOpsPostLane` and the mask keys reachable only from the piano footer — a
  thumb could drive them, a recipe could not.
- `renderMode` with a knob, a button, a row and a verb all agreeing, and no
  renderer reading it.
- Now: two signatures that agree until they don't.

Every one is **a consistency that is real but unenforced.** Nothing is broken
in any single file. The system has an invariant it never wrote down, and the
invariant holds by coincidence until someone does exactly the right thing.

The fix is never to check harder. It is to remove the second place the truth
could live. `_starSigOf()` is not a guard — it is the deletion of the
opportunity.

---

## Say it once

The storm announced itself, constantly, and that is why it hid.

```
STARS clamped → 24f @ 0.25
STARS clamped → 24f @ 0.25
STARS clamped → 24f @ 0.25
```

A reader — human or model — sees a clamp message and thinks about clamping.
The budget looks suspicious. The cap looks too low. The knobs look wrong. Every
one of those is a plausible, wrong lead, and the message supplied all of them.

The information that mattered was not in any line. It was in the *count* of
lines, and nothing in the output pointed at the count.

**A verdict repeated is a different claim from a verdict stated.** If a message
fires once per attempt rather than once per verdict, it stops describing the
thing it names and starts describing the loop it sits in — and it will be read
as the former.

Noon read it correctly in seconds, from the shape of the screen rather than the
content of the line: *the stars get clamped more than once a frame, I bet
there is no need for that.* That is the count being read directly, by an eye,
because no instrument was reporting it.

---

## Ten artifacts

Era 2 went ten artifacts without a device reading. Every number in every stamp
was Node or arithmetic, and every stamp said so, and saying so did not help.

The first time the POCO was asked, it found something in one screenshot.

`ru_01` already says it: *Node proves the code loads. Only the device proves
what it costs.* What this artifact adds is narrower and worse — **the device
is not only the authority on cost. For a whole class of fault it is the only
witness at all.** Not a better measurement than Node's. The only one.

Ten artifacts of green was not evidence of health. It was evidence of not
having looked.
