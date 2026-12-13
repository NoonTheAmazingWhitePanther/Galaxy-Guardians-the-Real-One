# Four clocks and a new name

*SuperHorsePirate 1.023 → FLYING GREEN🍀🥷 1.000 · ordinal 21023 → 31000 · 2026-08-18*

W.0 was void at open — 1.023 boots. The session opened on W.15 and never ran it.

---

## What was built

**`pi_core.js`** — `ru_08` for the Piano arithmetic. `_beatFit`, `_evenRates`
and an inline bucket loop moved out of `ai_world.js` and are now owned once.
Two things changed in the move and neither is cosmetic: `beatFit` takes the
inferred Hz as an **argument** instead of reading `ScreenGov` (an instrument
that reaches into the governor can be moved by it), and `beatFit([])` returns
`win: null` — the old one divided by `periods.length` unguarded, so an empty
ring produced a table of NaN means **and elected a winner from it**.

**Three new Pianos.** Physics (`mn_loop.js:174`), Input (`ii_module.js`,
pointermove), Texture (`re_renderer.js`, after the tween). Each has two
counters, and in every case the second one is the point:

| Piano | counter 1 | counter 2 | what one alone would hide |
|---|---|---|---|
| Physics | `steps` | `live` | 60Hz sim while `FutureCache` replays and the solver idles |
| Input | `delivered` | `processed` | healthy pointer rate while `InputGov` drops a third |
| Texture | `interp` | `tween ran` | a correct picture that was never slid |

**Two gates.** `check-piano-clocks.mjs` gives `ru_01` enforcement for the first
time — AST ancestor walk, fails on any conditional guard, six mutations all
fire. `check-piano-core.mjs` is `ru_08` — one producer, structural fingerprint.

**Four tabs on the Piano window.** `fp_tabs.js`. Only the active tab lays out
or draws; a reader tab builds two rects and a strip against the FPS tab's
slider, ∞ key, 22 chips, 60 slots and control column.

**`pianos` verb** — reads all four clocks and asks whether they are independent.

---

## What was found by reading, not by running

- **`GRAPH_PAGES` held two `user` pages.** `ma_panel-pages.js` gained a `user`
  entry; `ma_graph-pages.js` kept appending its own. Statistics showed
  `10/11 USER` and `11/11 USER` rendering the same graphs, and turning past
  USER landed on USER. Fixed — concatenation became a union by id.
- **W.PAGES cites the wrong file and count.** It names
  `ma_html-gui-editor.js` with eleven ids; the debug book is
  `ma_panel-pages.js` with ten. The eleven was `GRAPH_PAGES` **including the
  duplicate** — the wrong count was the symptom of the live bug above.
- **Sliding already exists.** `StateCache.getInterpolationData` +
  `TweenRenderer.applyTween`, driven by `alpha = F._coastSteps`. State
  interpolation, not pixel blending — cheaper and without ghosting. Nobody has
  ever checked it runs; both its exits are silent.
- **A rate bias I built and then caught.** The Physics Piano summed n step
  counts over n−1 intervals: 0.8% over at 120 frames, **33% at the 4-frame
  floor**, which is where readings get taken after a change.
- **`check-piano-core` fired four times on a clean repo** before it was
  tightened. `1000 / v` is how every fps figure here is computed and the walk
  descended into nested functions, so the largest scope always matched. A gate
  already red cannot show that a mutation fired.
- **`bump-version.mjs` renames history.** `--era` rewrote *every*
  `VERSION_NAME` occurrence, including era 2's lineage entry, relabelling
  SuperHorsePirate as FLYING GREEN. Corrected by hand. **Not fixed in the
  script.**

---

## The rebrand

Era 3. `VERSION_PAD` held at 3 deliberately. Raising it to 4 for a `1.0000`
string would move `normalizeOrdinal`'s threshold from 10,000 to 100,000, and
every historical ordinal falls below it: 21023 → 121023, 30003 → 130003. The
ledger is append-only; a wrong line is unrecoverable.

Emoji sits directly in `VERSION_NAME` by Noon's ruling. It survives
`JSON.stringify` and the constellation pass. **It has not been through a zip
name, a git path or an Android filesystem** — see the open item.

---

## What is not known

**Nothing built this session has been on a screen.** Every gate is green, every
harness ran under Node, and not one pixel has been drawn. The `HEAD_TOP` shift
moves the Hz slider, AUTO, ∞ and 22 rate chips down 20px in one edit.

First thing to check on boot: **open the Piano, press a rate chip, confirm it
sets the rate it shows.** If the chips are off by 20px, that edit is why.
