# tc_probe.js

## file

The re-test. Synthetic taps at randomized human-like timing against real recorded regions, verdict
Yes/No/Maybe/Skip per region.

## why

"Random Hz" is not noise for its own sake — it is the actual failure mode. A fixed-interval sweep
tests one thing: whether the device can answer a metronome. No person taps like a metronome. A missed
touch that only happens when two taps land 43ms apart — a debounce window eating the second contact —
is invisible to a fixed-Hz sweep and is exactly the bug a person hits by accident.

The jitter is bounded, not unbounded: `HZ_MIN`/`HZ_MAX` cover the interval range a real thumb produces,
checked by `check-touch-probe.mjs` so a broken RNG cannot silently narrow to one value and stop being a
jitter at all.

This file never touches a real device from a gate. `dispatchEvent` on a synthetic `PointerEvent`
requires a DOM, and Node has none. The gate proves the MATH — interval distribution, region geometry,
verdict thresholds. Whether a dispatched tap actually registers is device truth, and only the POCO is
the authority on that.

## verdict

Four states, not two. A region that responds every time is Yes; one that never responds is No. Both
are rare on real hardware — most regions are Maybe, and collapsing that into a boolean would hide the
exact thing worth knowing: how consistent is it. Skip is the honest answer for a region with too
little real data — reporting Yes or No on n=1 would be a guess wearing a verdict's clothes.

## run

`tap(x, y)` is supplied by the caller, never imported. This module has no opinion about how a
synthetic tap is dispatched, so the math stays testable without a DOM.

## eye

A region can report Yes on every synthetic tap and still feel wrong under a real thumb — dispatched
events skip hover states and the felt latency between contact and response. `tp_render.md#eye-never-zero`
applies here exactly as everywhere else in the book.
