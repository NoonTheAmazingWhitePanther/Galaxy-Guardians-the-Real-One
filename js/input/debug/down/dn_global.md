# dn_global

## File

The two surfaces that sit above every panel: the work wheel and the global
master slider. Both are tested before any panel is consulted, because both can
be drawn over panels and a press landing on them was never meant for whatever is
underneath.

## The asymmetry is intentional

The work wheel uses `claim` — capture and `preventDefault`, but no
`stopImmediatePropagation`. The global master uses `claimHard`.

This is preserved exactly from the original. The wheel lets other listeners on
the same element still see the event; the master slider does not. Nothing in the
old code explained the difference, and this file does not invent a reason — it
records that the difference exists and is deliberate enough to survive a
refactor unchanged.

## Device pixels

The work wheel hit-tests in device pixels, so the client coordinates are
multiplied by `DEBUG_STATE.dpr` before the test. Every other stage in the chain
works in panel space via `_toPanel`. The wheel is the one exception.
