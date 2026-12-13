# Seven windows, one sheet

`su_2026-08-13b_seven-windows-one-sheet.md`
Loaded: **SuperHorsePirate 1.016, ordinal 21016** (`SuperHorsePirate-1_016-work-3.zip`).
Closed at **SuperHorsePirate 1.017, ordinal 21017**.

## What was asked

Continue the Dark Window work. Wave one had already landed in the loaded
artifact: `css/base/01b_window.css` holding the token sheet, the AI Console
shell converted to classes, and `check-window-css.mjs` green at 50/0.

This session took it from one consumer to seven, in two waves, and opened a
device finding that is still unresolved.

## Wave two — the Check List

`de_check-list.js` had 321 lines and not one class. Everything it looked like
was a `cssText` string built in the builder.

**Three of its colours were near-misses of the console's.** Body
`rgba(6,9,16,0.94)` against `rgba(8,12,20,0.94)`. Border
`rgba(160,200,255,0.45)` against the accent's `rgba(127,216,255,0.45)`. Title
`#9fd4ff` against `#7fd8ff`. None of the three was ever chosen — they were
typed on different days. The console wins all three, which is the whole point
of having a sheet.

**The sticky head is gone.** `.gg-win` is a flex column that clips its own
overflow, so the head and the foot became siblings of a scrolling middle
rather than a sticky element inside one scroller. Same picture, one less
stacking rule, one new class (`.gg-win__scroll` — `.gg-win__log` is a
transcript and pads differently).

**Ticked became one class on the row.** It had been five ternaries, one per
child, each carrying its own faded copy of the same decision. The cascade
already does that job and cannot get one of the five wrong.

321 → 303 lines. State colours were declared as tokens rather than spelled
eight times: `--win-ok-*`, `--win-warn-*`, `--win-danger-*`, `--win-text-muted`,
`--win-revert-ink`.

**They are NOT claimed to be the Piano's greens and ambers.** The mirror check
still lists those as unaligned. Folding canvas ink into the DOM palette is a
later ruling with its own blast radius, and declaring a token that the Piano
contradicts would have created exactly the drift the sheet exists to stop.

## Wave three — five modals at once

`sh_confirm`, `sh_paste`, `ai_profile`, `cy_panel`, `cy_import`. Written on
different days, each grew its own copy of the same three ideas: a full-screen
sheet with a title and a textarea, a small card floating on a dimmed backdrop,
and a row of buttons where one is filled and the rest outlined. **Four of them
shared a `bst` local** — the same button string, retyped per file.

Where they disagreed, they disagreed by a hair:

| | copies | resolved to |
|---|---|---|
| sheet background | `rgba(4,7,12,0.97)`, `rgba(4,7,12,0.98)` | `0.98` — a full-screen sheet showing the simulation through it is noise |
| warning ink | `#ffb4a8`, `#ffb4b4` ×2 | one ink |
| button radius | 7px small, 8px big, nothing choosing | 7px small, 8px big, stated once |

New vocabulary: `__scrim`, `--card`, `--sheet`, `--over`, `__head`, `__sub`,
`__body`, `__lead`, `__dim`, `__warn`, `__msg` (`--bad`/`--ok`/`--tall`),
`__field`, `__actions` (`--end`/`--wrap`), `__dots`/`__dot`, and the button
weights `--primary` `--ghost` `--big` `--grow` `--danger` `--idle` `--armed`.

**State became a class, not a colour.** `cy_import` armed and disarmed its two
restore buttons by rewriting `cssText` four times from a local string, and the
disarm copies had already drifted from the arm copies by a border. That is one
`arm(true|false)` now. `cy_panel`'s part dots and copy button the same.

## The gate caught me, correctly

I first wrote the note's face as `` `gg-win__msg--${face}` ``. It failed:

```
FAIL  cy_import.js: .gg-win__msg--${face} is declared in the sheet
```

**A class assembled by interpolation cannot be checked against the sheet**, and
checking is the only thing the gate does. Rewritten as three named constants.
This is the second time a gate has caught a construct that would have passed a
reading — the first was the double-template rebake in the Bake Law.

## The GUI editor finding — UNRESOLVED, instrumented

Noon reported from the device: a layout holding only Statistics and Reading
widgets (the green read-only ones) fits correctly inside the GUI editor and is
**overgrown on the live page**. Confirmed as the box, not the text.

I compared `ge_widgets._makeViewWidget` against `gm_widgets._viewWidget` line
by line. They agree on everything: same `--pad-size` cell, same
`W*cell + (W-1)*gap`, same `fillView` with the same `vfz`, same 10px radius,
both roots `position:fixed; inset:0` on `body`, both calling
`GuiEditor._measure()` fresh, and `box-sizing:border-box` is global in
`02_reset-canvas.css` so neither is content-box. Nothing writes `--pad-size`,
`--grid-cols` or `--grid-gap` at runtime.

**By static reading they should be pixel-identical. They are not.** So the
disagreement is between arithmetic and layout, and no amount of further reading
will name it.

`gm_tick._frameAudit` was added instead: after each widget lands, ask the box
what size it actually became and compare it to what was asked for. Silent
unless they differ by more than a rounding pixel. One rect read per widget per
**build**, and a build happens on a page change, not per frame.

It prints span, asked, got, delta, live cell and gap, the inline width and
height as strings, and the computed `box-sizing` — enough that the line names
the cause outright rather than narrowing it. **It is an instrument, not a
feature**, marked temporary in the source; delete the member and its one call
site once the cause is named.

## Gates

| gate | result | runs |
|---|---|---|
| `check-window-css` | 196 PASS / 0 FAIL | 3 consecutive |
| `check-css-identity` | 9 PASS / 0 FAIL | 3 consecutive |
| `check-free-names-ast` | 458 files · 0 free names · 0 parse failures | 1 |
| `check-boot-graph` | 6/6 entry graphs evaluate | 1 |

Four mutation tests, all fired:

- typo a Check List class → `FAIL .gg-win__itembdoy is declared in the sheet`
- re-introduce a literal radius → `FAIL keeps no literal: a radius`
- typo a carry class → `FAIL .gg-win__dotz is declared in the sheet`
- re-introduce the accent ink → `FAIL keeps no literal: the accent ink`

`css/_baseline.sha256` bumped twice, deliberately, each bump logged in the file
with what changed and why. Both waves are appends: no rule that existed before
this session was edited.

## What is NOT measured

**Nothing in this session was seen on a screen.** Node compared strings and
hashes. Seven windows changed how they look and not one of them has been
looked at. The POCO votes on whether they still read right — and in particular
on whether the Check List's head/foot restructure survives a real scroll, and
whether the sheets' `--sheet` reset of border and radius is correct against a
device screen edge.

The frame audit is the one thing here designed to be read on the device.
