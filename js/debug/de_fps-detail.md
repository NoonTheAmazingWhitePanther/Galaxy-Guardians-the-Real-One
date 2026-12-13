# de_fps-detail

## file

**THE DETAIL LINE UNDER THE FPS BAR.** One string, rebuilt at 1Hz, and empty
whenever the presentation path is raw.

A blank line means *nothing is being done to the picture* — it does not mean
nothing is known. That distinction is the whole design: the bar is a record of
what has been **bent away from raw**, so every segment it prints is a segment
somebody turned. A readout that also printed its neutral values would train the
reader to stop reading it.

## one-second

The same beat `FpsCounter` already keeps. `paintFps` and `virtualFps` are only
republished on a 1000ms boundary, so a line rebuilt faster would redraw
identical bytes and charge the DOM for it. Between beats this module is one
subtraction and a compare.

## raw

Six conditions, each read from the module that **owns** the value (ru_08):

| condition | raw value | producer |
|---|---|---|
| present rate | equals the panel | `RenderPulse.hz` / `panelHz()` |
| frame skip | `0` | `RenderGov.frameSkip` |
| division | `1` | `subDiv()` |
| alpha | `255` | `AlphaPlay.raw` |
| regions | `1` | `Partial.regions` |
| cap | not capped | `screenRate()` vs `panelHz()` |

**NOT READ FROM THE PIANO'S `PS` RECORD.** `PS.screenHz` and `PS.simFps` are
written by the Piano's own `prepare()` and `rebuildTemporal()`, so on a session
where the panel has never been opened they hold their construction defaults —
60 and 0. A bar that trusted them would print a confident wrong number on
exactly the run where nobody could open the Piano to check it. `screenRate()`
and `panelHz()` read the knob and the governor directly and are live either way.

`PS.subDiv` is the exception and it is safe: its default is 1, which is also
the raw value, so a never-opened Piano reads *raw* rather than *unknown*.

## divisor

**ASKED FOR, NEVER DERIVED.** `fp_temporal` is explicit that the division is the
SETTING and the slot count is its consequence: recomputing it as
`simFps / slots` silently promotes a ×2 to a ×8 across a rate change, which is
the exact bug that comment was written to close.

## capped

**UNCAPPED IS `target >= panel`, NOT `target === Infinity`.** `fp_screen`
resolves uncapped to a finite number on purpose — `Infinity` does not survive
the JSON round trip `co_prefs-store` puts hand-set knobs through — so the test
has to be the comparison and not the sentinel.

## delta

**Δ IS AGAINST THE PRESENT RATE, AND IS NOT THE PIANO'S `expected`.**

`fp_stats` publishes a `presented`/`expected` pair where `expected` is the
MASK's arithmetic: how many keys the pattern lights, clamped to the screen.
That pair is the authority and this is not a second copy of it (ru_08). Δ here
is the simpler question the top bar can always answer — delivered paints
against the rate the pulse is asking for.

When the Piano is open its pair is the finer reading, and the two are allowed
to disagree out loud.

## israw

The single predicate. Every visibility decision in this file goes through it,
so "what counts as raw" has one definition and one edit site.

## sample

Called from `frameGovernors`, which already holds `t`. Not `performance.now()`
— that would be a clock read per frame to decide whether to do nothing.

Returns `true` only when the string actually moved, so an unchanged line
touches no DOM.
