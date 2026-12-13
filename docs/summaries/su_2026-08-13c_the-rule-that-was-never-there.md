# su_2026-08-13c — the rule that was never there

written 2026-08-13 · SuperHorsePirate 1.018 · ordinal 21018
opened on 1.017 · five waves of window work and one gate that should have
existed since the CSS split

---

## What was asked

One line, pasted from the device:

```
[Materializer] FRAME AUDIT 'debug' @1,1 span 1x1 · asked 38.0x38.0 ·
got 40.0x40.0 · off by 2.0x2.0 · cell 38 gap 6 · inline w='38px' h='38px'
box='content-box'
```

Then: continue, and close.

## The finding, and it was not in the Materializer

`box='content-box'`. `_buttonWidget` sets `width:38px` inline and adds a 1px
border; content-box adds it on top. Every bordered widget was off by exactly
2.0 on both axes and would stay off. The Materializer's arithmetic was right
all along — it was reporting a fault upstream of itself, which is what an
audit is for.

`* { box-sizing: border-box; margin: 0; padding: 0; }` was not reaching the
page. It is declared in `css/base/02_reset-canvas.css`, first rule of the
part, and it had been silently discarded since 1.016.

## Why, exactly — and the shape matters more than the fix

The CSS split has a convention: a section's `/* ====` opener lives at the TAIL
of the previous part, its `==== */` closer at the HEAD of the next. That keeps
`check-css-identity` byte-perfect across the seam.

`base/01b_window.css` was authored on 2026-08-12 with its own BALANCED comment
block instead. So in the joined sheet:

1. `01_theme-vars.css` ends with a dangling `/* ====` — opening a comment
2. `01b_window.css` closes it early with its own prose block's `*/`
3. `01b_window.css` ends with `}` and no opener
4. `02_reset-canvas.css` opens on `2. RESET & CANVAS` / `==== */` — an ORPHAN

A stray `*/` at top level is an invalid selector. CSS error recovery does not
stop there: **it consumes tokens until it has swallowed the next `{...}` block
as well.** The next block was the reset. One malformed comment, one rule
silently gone, no error anywhere.

Fixed by moving 01b's opener from its head to its tail, which is all the
convention ever asked for.

## THE GATE THAT SHOULD HAVE EXISTED — `check-css-parse.mjs`

Every CSS gate we had was green through all of this, and each was telling the
truth about the wrong thing:

- `check-css-identity` proves the parts JOIN to equal `styles.css`. Byte for
  byte. That is a statement about bytes and says nothing about CSS.
- `check-css-extracted` proves the injected literals equal their parts.
- `check-window-css` proves classes and tokens agree.
- `gen-css` proves the build is deterministic.

None of them **read the sheet as a browser reads it.** The new gate does, with
`css-tree`, in five sections. Two of them are the two shapes of the same
structural footgun:

**Section 2 — the orphan closer.** The 1.017 fault. Produces a parse error, so
it is at least findable once you look. Mutation: 3 assertions fire.

**Section 5 — the silent swallow, and this is the worse one.** Text appended
to the END of a part lands AFTER the opener the next part is going to close.
The appended rules vanish into a comment, the sheet parses **clean**, and
nothing anywhere says a word.

I know section 5 is necessary because I did it, today, an hour after fixing
the first one. The entire History-sheet block went into the file and
disappeared into a comment, and `check-css-parse` sections 1–4 all passed. The
convention makes appending to a part dangerous by construction. That will
happen again to whoever appends next, so it is checked and not remembered.

**Section 3 names two rules that must survive the join by name** — the global
reset and the base window. A rule whose loss is silent needs someone counting
it.

## Five waves of windows — eight to fourteen

Wave three ended at seven windows. This session took it to fourteen.

**Four — ConsoleView.** 20 accent literals, 4 warn inks. GLASS STAYS GLASS: its
`@role` says the `backdrop-filter` DOM overlay is on purpose, so only the
accent and the amber were claimed. It is not being made to look like the AI
Console. Its accent moved 130,210,255 → 127,216,255 — three units on two
channels, the drift 01b names in its own prose.

**Five — the menubar.** Its sheet was already the aligned accent, spelled out.
`mb_mount` and `mb_fill` lost every `cssText` to a `gg-mb-*` vocabulary; 97→81
and 75→66 lines. TAB_H stayed JavaScript's — `mb_metrics.js` owns 48 and the
reason it is 48, so MOUNT publishes it as `--mb-tab-h` rather than the sheet
keeping a second copy.

**Six — the History sheet and the template picker.** `hs_panel`'s private `C`
table is gone: six colours, five of them near-misses of tokens that already
existed, and one — `#ffb4a8` — that wave three had ALREADY ruled on and folded
into `--win-bad-ink`. 218→187 lines.

**Seven — the trapped-shell alert.** A SECOND PALETTE, on purpose. Amber on
brown is not chrome; it is the one surface that says the shell is holding your
work hostage, and folding it into the blue would be consistency doing damage.
Every `--win-alert-*` value is the one `ui_webview-warn.js` already had.

**Eight — the session clock.** The alert's geometry became `.gg-win--banner`
and its amber became a skin, so the second banner adds a voice rather than a
second box. `#8fffbe` was NOT merged into `--win-ok-ink` `#8ef0a8`: one is the
colour of a test that passed, the other is the colour of a person being asked
to leave the chair. Merging them would make the engine congratulate you for
standing up.

## The gate caught me four times, and was wrong once

1. `gg-win__entry--${v}` — a class assembled by interpolation cannot be
   checked against the sheet. Same fault wave three hit. Now a named pair.
2. `gg-win__scroll--pad` — used before it was declared.
3. The alert's first two mutations **passed**, which was the gate's fault, not
   mine getting lucky: section 4 bans gradients, radii and shadows but not an
   arbitrary colour, so `cssText = 'color:#ffca8f'` sailed straight through.
   Three consumers moved into LIFTED, which bans colour outright.
4. Then it failed `hs_panel` for a hex **in a comment** — the header that
   names `#ffb4a8` precisely so the next reader knows which drift was ruled
   on. Punishing a file for explaining itself is the wrong test. Comments are
   stripped before literals are counted. Code only.

## Gates at close

Three consecutive clean runs, all four, at close:

| gate | result | runs |
|---|---|---|
| `check-css-parse` (new) | 60 PASS / 0 FAIL | 3 |
| `check-window-css` | 366 PASS / 0 FAIL | 3 |
| `check-css-identity` | 9 PASS / 0 FAIL | 3 |
| `check-css-extracted` | 12 PASS / 0 FAIL | 3 |
| `check-free-names-ast` | 458 files, 0 free, 0 parse fail | 1 |
| `check-boot-graph` | 6/6 entry graphs | 1 |
| `check-templates-surface` | 15 templates, 33 needs, 32 eye | 1 |

Mutation tests written and fired this session: 11.

Baseline bumped five times, each with its reason in `css/_baseline.sha256`:
`9e89…` `2953…` `868c…` `b587…` `bf98…` `74f2…`.

## WHAT IS NOT MEASURED

**Nothing in 1.017 or 1.018 has been on a screen.** Not one pixel. Fourteen
windows have changed appearance across two sessions and every claim in both is
Node or arithmetic.

Specifically owed to the POCO:

1. **Does the FRAME AUDIT go silent?** That is the whole entry point. If it
   does, `_frameAudit` and its call site can be deleted — the member says
   TEMPORARY itself. If it does not, the reset is not the only cause.
2. **Everything sized by inline px with a 1px border shrinks by 2px per axis.**
   That is the correct size and it is still a visual change across the app.
3. ConsoleView's accent moved three units. Does the console still read right?
4. The menubar's strip and panel backgrounds and its panel radius moved to
   sheet values. Small, real, unseen.
5. The History sheet, the picker, the alert and the clock: all four rebuilt
   from classes, none looked at.

## Findings not acted on

- **`check-menubar-surface.mjs` cannot run.** It reads
  `/tmp/orig_menubar_src.js`, a file from the split session. It CRASHES rather
  than fails, which is worse — a crash reads as an environment problem. It
  predates today and was not touched. A gate that cannot run proves nothing
  and should not be counted among the gates.
- **`js/debug/ai/ai_todo.js` exists** and is in neither `bx_files.list` nor
  `tree.txt`, both stamped 2026-08-11. The TODO door may be partly built. Any
  claim that the banked todos are unreachable is STALE until checked.
- **`mb_bind` and `mb_hotkeys` deliberately left.** Their colours are STATE,
  not chrome: bound / owned / free, and KeyHealth's four-colour scheme
  arriving as `c.fill/line/text`. KeyHealth is the declared authority for
  those four and each is supposed to be derived from evidence. Folding them
  into the window palette is a ruling with its own blast radius.
- **ConsoleView's reds and text white are untouched.** It uses `255,127,127`
  where the sheet's danger is `255,140,140`/`#ffb3b3`, and text `240,245,255`
  against `--win-text` `205,222,240`. Those are not drift, they are different
  colours, and picking one is a ruling.

## RU_09 IS OWED ON SIX FILES

`cv_util`, `mb_mount`, `mb_fill`, `hs_panel`, `ai_templates`,
`ui_webview-warn`, `ui_session-clock` — seven — all now say something
different from what their `.md` siblings describe. **The siblings live in the
DOCS repo, which was not loaded this session.** This was a deliberate call
made near the end: loading it would have spent the room the close needed. It
is the first thing next session.

`to_todo.md` is also in the docs repo, so **no todo file was written at close
this session.** That is a gap in the process, stated rather than papered over.

## Rulings owed by Noon

1. The four inks the menubar kept as literals — dim item, two white
   hairlines, foot, and the mark's amber `255,205,90` which is NOT the
   sheet's `255,215,127`. Token or literal?
2. ConsoleView's reds and text white (above).
3. `mb_bind` / `mb_hotkeys` and KeyHealth's four colours (above).
4. Whether the Piano's greens and ambers in `fp_paint.js` ever join. Still
   deferred from wave three.
