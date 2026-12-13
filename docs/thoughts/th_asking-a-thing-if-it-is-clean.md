# Asking a thing whether it is clean
*written 2026-08-14 · 1.019*

Twice in one session, in two unrelated files, the same mistake produced a green
run over a real fault. Not a similar mistake — the same one, with a different
costume, which is the definition of a pattern worth writing down.

---

## The first

`check-window-css` section 5 exists to hold the Piano's canvas colours to the
Dark Window sheet. Canvas cannot read a custom property at paint time, so the
Piano keeps a copy in a table called `INK`, and a copy nobody checks drifts.

The check reads `INK` and compares its triples to the sheet. It asserts, in
those words, that *INK no longer carries the pre-alignment accent 130,210,255*.

That assertion was true. It was true for two sessions while `fp_piano.js` — one
file over, in the same folder, drawing the same window — stroked the window's own
frame with `rgba(130,210,255,0.70)`. Three more sat in `fp_doc.js`.

The gate did not fail to run. It ran, and answered the question it was asked. The
question was *is the table clean*, and the table was clean.

## The second

`de_ink.js` persists the palette to `localStorage`, with an opt-out so the gate
does not leave its test colour on the device it ran on. The gate asserts the
opt-out works: `setAccent('9, 9, 9', false)`, then check the colour moved.

Deleting the opt-out — making every write persist unconditionally — produced
**zero failures**. Node has no `localStorage`. `_store` is wrapped in a try/catch
around a `typeof` guard, so it is a silent no-op, so writing and not writing are
indistinguishable in the environment the gate runs in.

The assertion was about the flag. The bug would have been in the write.

---

## What the two have in common

Neither was a missing test. Both were tests that existed, passed, and were
pointed at the wrong thing — a proxy that agrees with the real thing right up
until the moment it stops.

`ru_06` already says this: *the check must not share the bug*. What this session
adds is that "sharing the bug" is not mainly about sharing **code**. Section 5
did not import `fp_piano.js`. The persistence test did not call `_store`. They
shared something worse: **a unit**.

- The table is the unit in which the accent was declared clean. The accent lives
  in the folder.
- The flag is the unit in which persistence was declared optional. Persistence
  lives in the storage.

A check inherits the blind spot of whatever unit it measures in. If the fault can
hide between two things of that unit — two files, two layers — the check cannot
see it, no matter how many assertions it makes.

## The repair, both times, was to change unit

Section 5b reads **fourteen files** instead of one export. It is not a better
assertion about `INK`; it is a different question, in a bigger unit.

The persistence test installs a **recording stub** and asks *was anything
written*. Not a better assertion about the flag; a different question, in the
unit where the answer actually lives.

Both repairs made the gate slower, longer and uglier. Both immediately found
something.

## The uncomfortable part

The first fault shipped in the same artifact as `check-css-parse` — a gate built
specifically because the split-comment convention had silently swallowed a CSS
reset, and built by someone who then committed the second variant of that same
fault an hour after fixing the first. That is written down in 1.018's ZIPSTAMP.

So: a session about a check that could not see a fault, which shipped a check
that could not see a fault, followed by a session that found it and immediately
shipped a mutation test that could not fail.

There is no version of this where the lesson gets learned once. The only thing
that has ever caught it is **the mutation** — breaking the thing on purpose and
watching whether anyone notices. M20 is in the ledger not because it passed but
because it *didn't fail*, and that was the only signal available. A test suite
where every mutation is expected to fail is a test suite that has never asked
whether it is watching.

Twenty-seven mutations fired this session. Twenty-six behaved. The twenty-seventh
is the only one that taught anything.
