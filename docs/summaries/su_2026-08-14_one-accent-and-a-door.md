# One accent, and a door
*1.018 → 1.019 · ordinal 21019 · 2026-08-14*

## Where it started
The session opened as bookkeeping: what is left of the CSS todo. There was no
`to_todo.md` — 1.018 closed without writing one and said so — so the backlog was
whatever ZIPSTAMP and the gates could be made to admit.

Four things were left. Two menubar sub-pages, ConsoleView's tab strip, the Piano
DOM migration, and six unaligned colours.

That list was wrong about the fourth item and did not know about the fifth.

## Wave one — the last DOM cssText in two windows
`mb_bind` (9 cssText) and `mb_hotkeys` (14) went to `gg-mb-*` classes against
`css/widgets/menubar.css`. ConsoleView's tab strip went to
`css/widgets/console-view.css`.

**`cv_sync` was the half nobody had counted.** It assigned `style.color` and
`style.background` on every tab on every page change. A gate looking for
`cssText` would have called the migration done with half of it still live.
Styling by property assignment is still styling.

Every value crossed unchanged. KeyHealth's four colours did not move —
`in_key-health.js` stays the one authority and the rows publish them as
`--kh-fill` / `--kh-line` / `--kh-text`. Copying four colours into a sheet to
make a file look finished is how a palette grows a second producer.

The gate found three things and two of them were gate bugs, not code bugs:
`&#8250;` matched the hex-literal shape, so every module spelling a glyph as an
entity was a false red; and `<style id="gg-mb-css">` looked like a missing class.
The third was real — `#ffd77f` sitting in the sheet as a literal when it is
exactly `--win-warn-ink`.

## Wave two — the finding
Scoping the Piano migration turned up `fp_piano.js` line 90:

    ctx.strokeStyle = 'rgba(130,210,255,0.70)'

The pre-alignment accent. The exact drift `01b_window.css` was written to end,
painting the Piano's own window frame. Three more in `fp_doc`.

`check-window-css` asserts *"INK no longer carries the pre-alignment accent
130,210,255"* and that was true. It read the `INK` block and nothing else. Green,
and wrong, since 1.018 — **the check shared the bug's blind spot** (`ru_06`),
the same shape as the swallowed `box-sizing` reset it was built after.

Then the grep widened: **twenty-nine files, eighty-four sites**.

## Wave three — one accent
`de_ink.js`. One triple, memoised per alpha because `accent(a)` runs per control
per panel per frame and `` `rgba(${A},${a})` `` allocates a string every call.
Twenty files migrated.

Two files were migrated and then **reverted**. `cf_config-overlay` is FACTORY
DEFAULTS, data only, and its `ACCENT_COLOR` feeds `--accent-color` — which the
sheet says in writing is a separate ruling with a wider blast radius. Migrating
it would have folded the window accent into the bar/pad/satellite accent by
accident. `cf_config-index` is the SAFE_FALLBACK, and a fallback that imports is
not a fallback. Both are named exemptions that print every run.

The eighty-four literals were not merely repeated. They were repeated **at twenty
different alphas**, which is why nobody had changed the accent in the two
sessions since the sheet declared it stale: there was no single thing to change.

## Wave four — the handle
`de_ink` shipped `setAccent` and nothing called it. Same fault as
`queOpsPostLane` and `ai_mask`'s ADAPT/M1/RED: reachable from code, from no
thumb. `ink` closes it — a swatch name or three numbers, live, persisted, with
the Δ printed because three units on two channels is invisible without a number.

Not a knob, deliberately. A knob has a governor that may steer it. There is no
AUTO for *what colour do you like*.

## The gate that lied, and how it was caught
Mutation M20 deleted the persist opt-out. **Zero failures.** Node has no
`localStorage`, so `_store` was a silent no-op and the mutation could not be
seen. A recording stub fixed it: the gate now asks *was anything written*, and
asserts both directions, because an opt-out that opts out of nothing is not an
opt-out.

The same lesson landed twice in one session, in two different files. That is not
a coincidence, it is the shape of the mistake this project keeps making: **asking
a thing whether it is clean, in its own unit.**

## Gates — three consecutive clean runs at close
    check-canvas-ink        82 PASS / 0 FAIL     3 runs   (new)
    check-window-css       466 PASS / 0 FAIL     3 runs   (was 366)
    check-css-parse         60 PASS / 0 FAIL     3 runs
    check-css-extracted     12 PASS / 0 FAIL     3 runs
    check-css-identity       9 PASS / 0 FAIL     3 runs
    check-free-names-ast   460 files · 0 free · 0 parse fail
    check-boot-graph       6/6 entry graphs

**Mutation tests written and fired: 27.** One of them (M20) failed to fail and
was rewritten until it could.

## What is still unmeasured, stated plainly
**Nothing in 1.017, 1.018 or 1.019 has been on a screen.** Not one pixel.
Fourteen windows across two sessions, then every canvas panel, control, slider,
dropdown, knob, checkbox, colour picker, the panel master, the router's
selection chrome, the debug renderer, the selection tool, the AIMS overlay and
the dormancy witness in this one. Every figure in all three is Node arithmetic.

`ink` is the fastest way to end that: open the console, type `ink`, and twenty
files prove themselves on a real screen at once.

Low-Hz power savings remain an unverified hypothesis. Say "plausible".

## Owed at this close
- **Five palette rulings**, written up in `to_todo.md` — the two config files,
  the Piano's double stroke, the menubar's red and green, KeyHealth's four, and
  which of the fifty-four colours outside INK are semantic.
- **The Piano DOM migration is not scoped.** It was carried for two sessions as
  the next step of a styling migration. It is a ~600-line rewrite with an
  AimsCast→native-touch change and a live `ru_01` tension. Three rulings first.
- `co_post-buffer.js` — built and gated at 1.018, still unwired.
- `BootVeil.report()` on the POCO, owed since 1.016.
