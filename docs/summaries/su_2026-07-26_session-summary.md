# Session Summary — 2026-07-26

**GG430.** The Work Wheel became a grid citizen, the GUI editor got a real
menubar, the keyboard became a first-class citizen (virtual keys, health
colours, and a hotkey system that binds to actions instead of buttons), a
parallel button system was found dead and deleted, and the todo folder was
rebuilt as a mirror of the whole repo.

---

## 1. THE WORK WHEEL BECOMES A GRID CITIZEN — THE HOST LAW

The wheel anchored itself to `#debug-btn`'s bounding rect. Under THE ONE WAY
that button is a hidden safety reserve — and `.gg-hidden` is opacity 0, which
**still has a rect**. So the wheel was pinned to the ghost of a button nobody
can see: a fixed 36px instrument floating at coordinates with nothing behind
them, in no grid, at no size the layout ever agreed to. *It did not fit
because it was never given a place to fit.*

- `claim(canvas, w, h)` / `release()` — a cell hands the wheel a surface and it
  paints THERE at that size. Idempotent, so the 25ms materializer pulse can
  call it every pass.
- **WHEEL A still steps on the RENDERED FRAME.** The host is a surface, not a
  clock. A widget repainted by the grid's refresh interval would be a wheel
  measuring the interval instead of the engine.
- **THE FIT LADDER** — `BAKE_LADDER = [48,72,96,128,160]`. A host asks for a
  size; the atlas re-bakes at the first rung that covers it, cached per rung.
  Upscaling a 108px atlas into a large cell would blur the marker, which is the
  one thing this module exists to read precisely.
- **The card became HTML.** As a grid citizen the wheel has opaque widgets as
  neighbours; a canvas card would slide underneath them.
- Unhosted, it falls back to the old anchor path unchanged.
- New droplist entry `wheel` (kind `view`); host widgets in both the
  materializer and the editor; each releases when its page doesn't hold it.

## 2. THE TODO TREE — a mirror of the whole repo

`to_todo.md` was 988 lines holding 107 open and 18 done items in one file.
Rebuilt as `docs/todo/` mirroring the repo: `js/` (by code area), `docs/`,
`scripts/`, `tools/`, `research/`, `archive/`, plus `to_root.md` and the
cross-cutting `to_live-tests.md` · `to_decisions.md` · `to_audits.md` ·
`to_dreams.md`.

**Laws of the tree:** open items only (finished work lives in these summaries);
one area, one file; measure before you build; the POCO votes; a folder earns
its file. Verified by token-overlap audit that **zero of the 107 open items
were lost**, and that all cross-references resolve.

`to_housekeeping.md` dissolved — with a full-repo mirror every item had a real
home. What survived as genuinely cross-cutting became `to_audits.md`: *an audit
run once is an event; an audit re-run is a law.*

## 3. THE GUI EDITOR MENUBAR

`js/ui/maps/ma_gui-menubar.js` — File · Edit · View · Preferences · School ·
Hotkeys · Export · Import.

- **§32 applied to menus.** A menu is a PROMISE OF CAPABILITY, so a dead item
  that looks alive is the most expensive kind of lie. Live items are normal;
  held items are dim, marked `⋯`, and tapping one names itself in the update
  feed rather than silently doing nothing. Each menu prints `n live · n held`.
  Handlers are passed in from the editor, so an item can only go live by being
  wired.
- **Live acts:** Clean Page · Clean All · Return to DEFAULTS (This Page / All
  Pages) · Save (approve) · Revert · Export/Import Layouts · Day/Night.
- **CLEAN had a trap.** `layoutFor()` re-seeds the default set whenever a
  layout reads EMPTY, so `layouts[id] = {}` would be undone on the next read.
  Clean strips to the PERMANENT DOOR instead — non-empty, so it stays clean,
  and THE PERMANENT LAW holds by construction.
- **DEFAULTS was per-page only**, which is why "DEFAULTS are still not saved
  really": adopting a new default set meant walking all eleven pages by hand.
  `defaultsAll()` walks them.

### THE BAND LAW, and the correction Noon caught

The bar first reserved 72px, but the old band was one pitch (50px) — so every
cell moved down 22px **and the FIT LAW dropped a row**. The overshoot was
carrying the page title and the verbatim export line, both `pointer-events:
none`. **Rule left behind: RESERVE BAND FOR HIT-TARGETS, NOT FOR INK.** Band
cut to 48, the hint line floats above the control bar, grid restored to
identical row counts at every viewport height.

*Third occurrence of this bug in this file* (control bar at bottom+58px, then
the menubar at the top). Worth making the FIT LAW the only thing allowed to
hand out vertical space.

## 4. THE LEAN CONTROL BAR

Eight controls → five (`◀ CANCEL APPROVE LIVE/BASE ▶`). Export/import/DEFAULT
removed as menubar duplicates.

Two findings: the hint line **named the export button it no longer had**, and
`File ▸ Save` was wired to `_save()` — nearly a no-op, since every edit
auto-saves — while APPROVE, the act that actually commits the baseline, had no
menu entry. The menu had Save **inverted**. `approve()` / `revert()` /
`defaultsPage()` are now named acts shared by bar and menu.

## 5. EXPORT v2 — what a default standard needs to survive the trip

Two fields were missing, both fatal for authoring a default:

- **`debugPos` never travelled.** It lives in its own localStorage key, yet
  `layoutFor()` ENFORCES it on every read — so a file silently relocated its
  own debug door on import. The one cell THE PERMANENT LAW rests on was the one
  cell that didn't survive.
- **`rows` never travelled.** Row count is a function of viewport height (9 on
  a short screen, 14 on a tall one), so nothing downstream could tell a good
  layout from one quietly missing its bottom row.

Now `{ v:2, stamp, cols, rows, cell, gap, safe, viewport, debugPos, layouts }`.
Import reads `debugPos`, stays v1-compatible, and warns on row overflow.

## 6. LOADED + BATTERY BADGES

`js/debug/de_status-badges.js`.

- **LOADED** reads the Paster conveyor, **not the veil** — the veil lifts on a
  10-second dead-man timer, so a lifted veil means *"ten seconds passed"*, not
  *"everything arrived"*. ⏳ arriving · ✅ all in · ⚠️ **all in but some FAILED**
  · `·` nothing enqueued. An empty conveyor is deliberately NOT ✅: it trivially
  has nothing waiting, and reporting success there would be a lie. LONG opens
  the boot ledger.
- **BATTERY** — %, charging, time-to-full/empty. The card says plainly **it is
  not a power meter**; the browser reports a percentage and never watts. 🔌 when
  unsupported is normal, not an error.

Two reusable capabilities added: **`face()`** (any droplist entry paints its
own glyph from live state — a static glyph says what a button *is*, a face says
what it currently *reads*) and **`hold()`** (LONG was dead by construction on
anything that wasn't a `modes` pack).

## 7. THE TWIN LAW — base visibility derived, not listed

`_applyBaseVisibility()` hid a flat list of six ids whenever LIVE was on,
consulting no layout, and ran only at `init()` / `setLive()` — never on a page
change. It failed in **both** directions:

- **Remove a twin, lose the function.** Delete the `pan` twin and `#pan-pad`
  stayed hidden anyway — that page had no pan control at all. Deleting a widget
  deleted the capability.
- **STAND_DOWN modes had no GUI.** In BENCHMARK / RESET / FACTORY_DEFAULTS the
  grid clears but bases stayed hidden. Neither layer present.
- **The zoom trap.** `_defaultLayout` says *"no zoom twin — two hands on one
  camera"*, yet `zoom` is placeable and `zoom-bar` was never hidden.

Now a base hides exactly when a twin covering its function is on the CURRENT
page, using the same family rule as `_familyCount`. Verified across six cases:
identical on the default page, fixed everywhere else.

## 8. THE VIRTUAL KEYBOARD — 77 keys as individual buttons

`js/input/in_virtual-keyboard.js`.

**THE ONE DOOR** is the whole design: a virtual key dispatches a genuine
`KeyboardEvent` on `window`, the exact target `in_keyboard.js` listens on. One
press reaches every ButtonRegistry hotkey → the held-set → every binding. A
parallel path would drift the moment someone added a real-keyboard feature and
forgot the twin — and drift **silently**, since both paths would keep working,
differently.

- **Press and release are separate.** InKeyboard splits tap from hold by
  DURATION and the pan bindings are hold bindings, so a release-only key could
  never pan. `isHeld`/`pressure` read true for virtual keys.
- **Sticky modifiers** — one finger can't hold Shift and tap A. Shift/Ctrl/Alt
  arm for one key; Caps latches. Every other key's face updates live.
- **The string** — chars append, Backspace/Esc edit, **Enter commits** to
  `onCommit(fn)` subscribers.
- **THE FOCUS RULE** — with a text field focused, insert directly and dispatch
  nothing. Synthetic events can't type into inputs at all, and dispatching
  anyway would pan the camera while you type. *A real keyboard currently does
  exactly that* — `in_keyboard.js` has no focus guard. The one place the
  virtual keyboard is deliberately better rather than bug-for-bug.
- **A full keyboard doesn't fit the POCO** — QWERTY rows are 14 wide, the grid
  is 8. FIT TO GRID wraps all 65 keys at the real column count (9 rows);
  QWERTY SHAPE keeps the true shape and reports what won't fit. Both skip
  occupied cells rather than overwrite.
- Keys filtered out of TRIGGERS (77 would drown 25 real functions); they live
  in a new KEYS tab.

## 9. WASD + Z, AND THE HOTKEYS TAB

**A and D were never out-voted — they were never reached.** `_onDown` asks
`dispatchHotkey` first and RETURNS on consumption, before the key enters
`held`, and hold-bindings live entirely off the held-set. And since
`dispatchHotkey` compares raw `e.key`, `'A'` never matched hotkey `'a'` — so
**fast-pan worked while normal pan didn't**, which reads as a flaky keyboard
rather than a collision. That's why it survived.

- `debug-btn` d→`` ` `` · `dbg-closeall` a→x · `dbg-reset` z→u.
- `r` fixed by **deletion**: it carried a second camera reset that `0` already
  does. Removing a redundancy beats relocating two live claims.
- **Z = pan home** — centres, keeps zoom. Narrower than `0` (also resets zoom)
  and `f` (reframes). This also answers the open decision about the pan pad's
  inert prime.
- **Diagonals came free** — `_tick` walks every held key, so W+A moves both
  axes. Eight directions from four keys.
- **Hotkeys tab** reads `InKeyboard.list()` / `ButtonRegistry.list()` LIVE. A
  table maintained separately from the bindings would drift about exactly the
  thing you opened it to check.

## 10. KEY HEALTH — four colours, each with evidence

`js/input/in_key-health.js`. BLUE bound · GREY unbound · RED badly bound
(claimed twice, unreachable) · YELLOW called-but-buggy (a declared probe fails,
or it threw at runtime).

**Yellow needed a real fix to exist.** All four handler call sites invoked
handlers **bare** — a throwing binding propagated out of the listener, so in
`_onDown` the key never entered `held` and `preventDefault` never ran: **one
bad handler could break panning for every other key.** The wrapper that makes
keys turn yellow is the wrapper that stops that.

**Case discipline was the trap.** Single chars compare case-SENSITIVELY (hotkey
`a` genuinely does not shadow `A`); named keys compare case-INSENSITIVELY (the
raw key really is `'Delete'`). Getting this wrong would have invented false
reds — including on the very fast-pan keys that prove the rule.

Probes added to all 16 InKeyboard bindings and, after `register({probe})` was
added, all 12 buttons — **100% coverage**, so BLUE means *known good* rather
than *nothing known against it*.

## 11. THE PARALLEL BUTTON SYSTEM — found dead, read, and deleted

`bu_button-definitions.js` was **never imported and `registerAllButtons()`
never called**. `ButtonRegistry` was empty at runtime, `dispatchHotkey` always
returned false, and the boot collision audit had **never fired** — so the
a/d/r collisions were **latent, not live**.

The read found something worse than rot. All 22 targets existed, but every one
of the 12 buttons **already had a live owner** (main.js ×5, in_ui.js ×2,
canvas-satellites ×5), and the unrun copy had **drifted**:

| id | live | old definition |
|---|---|---|
| dbg-closeall | `TetrisFan.toggle(router)` | `TetrisFan.open()` |
| dbg-reset | `DebugRouter.undo()` | `DebugRouter.undoLayout()` |

`open()` reads `this._router`, which only `toggle(router)` ever sets — the
hotkey would have opened the fan with no router and never closed it. And
`undo()` reverts a KNOB while `undoLayout()` reverts a PANEL LAYOUT: the same
↶ button would have meant two different things depending on tap vs key.
**Switching the file on would have shipped both bugs at once.**

Deleted. Replaced by `js/input/in_hotkey-map.js`.

## 12. HOTKEYS BIND TO ACTIONS, NOT TO BUTTONS

The mistake was binding a key to a BUTTON — a button is a *place*, and a place
needs its own copy of the act, which is how it drifted. `InDroplist` is already
the engine's one registry of acts:

```
grid button ─┐
             ├─→ InDroplist entry ─→ the act
hotkey ──────┘
```

- Persisted `key -> action id`, 11 seeded defaults, **none colliding** with any
  movement or camera key.
- **ONE KEY, ONE ACTION, both ways** — binding a taken key REPLACES; binding an
  action that already has a key MOVES it, so no stale second key also fires.
- **Bind like adding a button:** Hotkeys ▸ ＋ BIND A HOTKEY → pick the action
  (dead ones show `✗ not connected` *before* you bind) → pick the key. Keys
  InKeyboard owns render **red and unpickable**, titled with what they'd shadow
  — the picker refuses to recreate the bug.
- Verified: bound keys consumed (`preventDefault`, never reach held-set) while
  `w/a/s/d` still reach it; double-claimed reads RED; a binding to a deleted
  action id reads YELLOW.

`ButtonRegistry` stays — `in_buttons.js` imports it and it remains the runtime
home for direct hotkey registration. It is simply no longer pre-populated by a
parallel file.

---

## FILES

**New:** `js/debug/de_status-badges.js` · `js/input/in_virtual-keyboard.js` ·
`js/input/in_key-health.js` · `js/input/in_hotkey-map.js` ·
`js/ui/maps/ma_gui-menubar.js`

**Deleted:** `js/buttons/bu_button-definitions.js`

**Modified:** `js/main.js` · `js/debug/de_work-wheel.js` ·
`js/input/in_droplist.js` · `js/input/in_keyboard.js` ·
`js/buttons/bu_button-registry.js` · `js/ui/maps/ma_gui-materializer.js` ·
`js/ui/maps/ma_html-gui-editor.js`

**Docs:** `docs/todo/` rebuilt entirely (35 files, 277 open items).

**Verified:** 508 relative imports checked, **0 dangling**. All todo
cross-references resolve.

---

## STANDING NEXT

1. **POCO walk of every mode LIVE** — still the gate on PRIME 1.
2. **§30 ONE GRID** — `docs/todo/js/core/to_maps.md`.
3. **⚠ Unreconciled:** Noon named FUN *prime* this session while §30 is still
   THE NEXT BUILD. Which goes first is recorded as an open question in
   `docs/todo/to_todo.md`, not decided.
4. **`e.key` vs `e.code`** — the hotkey map stores `e.key`, which is layout
   dependent; a set bound on QWERTY rebinds itself on AZERTY. Decide before
   exporting a default set.
