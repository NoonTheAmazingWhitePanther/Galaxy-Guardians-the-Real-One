# docs/summaries — every session, five lines each

Newest first. One entry per session file in this folder. `readme_claude.md`
has claimed this index existed since 1.002; it did not until 1.009. The
folder holds only what survived the era-2 reset — earlier summaries live in
`archive/`.

---

## su_2026-09-16_the-melt-target-was-already-written.md
*1.012 → 1.013 · ordinal 41013*

- **`getMeltTarget()` was written and called from nowhere.** Body death was a
  shrink-and-fade in place — `cx/cy` never moved. Wired: `ph_creation.js`
  fixes a start/target pair once at death, `pt_split.js` lerps position
  every tick, after `updateCOM`, so it wins for render.
- Hot debris decayed at `meltRate * dt * 2.5` — the fastest branch in the
  file — in the same branch pulling it toward the sun. Life almost always
  hit zero before position arrived. Noon's call: slow the clock (`2.5→0.6`),
  not make arrival the death condition. Still a timer, disclosed as such.
- Six materials shared one `sharedThermal` object; springs read zero
  material data (`makeSpring` took a flat `config.SPRING_K` always). Now
  per-material thermal numbers plus `springStiffMult`/`springBreakMult`,
  still placeholder, still not measured — one spring quality became six.
- `check-melt-material.mjs`, 81st gate: imports the real functions under the
  DOM shim, `--mutate` corrupts real measured values and re-asserts —
  4 FAIL under mutation, 9 PASS clean.
- Unpacking this session's own work zip has no `node_modules` — 10 CRASH
  until `npm install`, same failure already written up for 1.010's artifact.
  `check-budget` estimate mode showed 3 phantom overages the real tokenizer
  cleared. Nothing has been on the POCO; twelve artifacts running now.

## su_2026-08-21b_a-result-that-fits-in-a-clipboard.md
*1.003 → 1.004 · ordinal 41004*

- **`hello knobs` and `grow idle` ran on the POCO** — nine artifacts of device
  debt closed. The figures did not come back. "Fine" is not a measurement.
- `bytes`: K1 state, T1 ledger, D1 delta. Radix-36, checksummed, sparse — only
  manual knobs, because 182 defaults would bury the six that were set.
- **An index is an address.** A 4-char fingerprint of the knob catalogue rides
  every string. Insert one knob mid-list and every index after it shifts; a
  foreign string is REFUSED, not decoded into plausible numbers on wrong knobs.
- **NEVER RUN is carried as 0, not as an omission** — an omitted test reads
  exactly like a list nobody wrote, which is how `hello knobs` stayed invisible.
- Five faces ruled: modes are booleans today, and the moment they become an
  ordered list the order is an address. Persist the id, not the index.

## su_2026-08-21_the-binding-was-the-unit-of-work.md
*1.002 → 1.003 · ordinal 41003*

- **Six modules bound by panel JSON and registered by nobody.** `MemProbe`,
  `AtlasLedger`, `AnimOps`, `_PulseAdapt`, `_Red`, `_AutoM1`. `pa_memory`,
  `pa_animops` and `pa_pulse` drew blank in every artifact that shipped them.
  I hand-counted five; `check-panel-bindings.mjs` found the sixth.
- **`check-mem-probe` passed through all of it** — it imports the module and
  asks the module's question. The panel's question is whether the registry
  hands back the name. `ru_06`: a check written from inside inherits the
  blindness of what it checks.
- **The loop is clean.** 32 frame steps, each once. The waste is one level
  below: the binding, not the panel. 262 redundant getter invocations per
  refresh, absorbed by a read scope that memoises intermediates and never the
  leaf.
- **My constants shim used `export … from`**, which forwards a name out
  without binding it in. Four runtime `ReferenceError`s while
  `check-imports-resolve` stayed green. The pilot on one folder caught it
  before `--apply` put it in 37.
- `grow`, `learn` (64 verbs, 82 examples, 20 voices), `gen-wiki` (67% of the
  wiki marked UNWRITTEN rather than padded), and `this_session.rules`.
  **None of it has run on the POCO.**

## su_2026-08-11c_counting-the-paints.md
*1.010 → 1.011 · ordinal 21011*

- `realFps` counted rAF callbacks, not paints. Renamed `vsyncFps`; `paint()`
  now counts real presentations. Every defect below was invisible until it did.
- The beat was spaced by the `pulseHz` ladder, whose lowest rung is the panel
  rate — selecting 30Hz still painted 60. The beat is now the slot count:
  one key, one beat. 30→30.0, 15→15.0 paints/sec, holding under jitter.
- `floor()` on a beat grid matching the vsync grid dropped 26% of beats under
  0.4ms jitter — a 60Hz target delivering 44fps, present all along. One shared
  `_beatAt(t)` with a half-vsync tolerance.
- A 2-second baked loop played in **half a second** at H=15: `_framesFor`
  divided by `effectiveHz` while `AnimOps` advances per callback.
- `DENSITY_RUNGS` floored at 0.25, twelve times the default camera's need —
  9.8× the pixels on dpr 1, and dpr 1/2 indistinguishable. √2 ladder rounding
  up: −87% sprite bytes at the default view, undersampling unreachable.
- `cache.billboardCanvas.width = size` reallocates even when unchanged —
  14,080 backing-store allocations and 3,260MB churned in one pinch. Now 1,568.
- `co_atlas-ledger.js` + `check-atlas-census.mjs`: 8 of **26** allocators
  counted; `totalMB` is a floor. Five rulings owed, listed in the summary.

---

## su_2026-08-11b_the-poco-voted.md
*1.009 → 1.010 · ordinal 21010*

- The POCO was asked for the first time in ten artifacts and found a rebake
  storm in one screenshot: 10 FPS, `STARS clamped` printing every frame.
- The star signature existed **twice** as byte-identical template literals.
  1.009 edited one. They could never match again, so the whole atlas rebaked
  every frame — the clamp message was the symptom standing in front of it.
- Fixed by deleting a copy, not by syncing them: `_starSigOf()` is the one
  producer. 120 reads → 1 signature.
- No Node gate caught it and none could have. Two valid strings that are
  never equal is a runtime relationship, not a static property.
- **10 FPS remains unexplained.** One storm was removed; nothing proves it
  was the only one.

## su_2026-08-11_the-rate-is-the-frame-count.md
*1.008 → 1.009 · ordinal 21009*

- THE BAKE LAW written as `ru_08_bake.md`: a baked animation owns one frame
  per beat of the effective rate, and pixels — never frames — absorb the
  byte budget.
- `screenTargetFps` was a dead knob: three surfaces agreed, no module read
  it. `ScreenGov.effectiveHz` is now the one source, and above the real rate
  the Piano greys out and says COMING SOON.
- `NOMINAL_HZ = 60` left AnimOps; the 60-slot pulse mask became
  `slots = effectiveHz`, allocated once at 240 and resampled by density with
  a snap to clean divisors.
- `check-bake` section 7 — deleted in 1.008 rather than repaired — restored
  and mutation-tested six ways. Nine artifacts had read 9/0 with a hole.
- **The POCO has not voted in ten artifacts.** Every figure is Node.

## su_2026-08-10_three-splits.md
*1.007 → 1.008 · ordinal 21008*

- `de_fps-piano.js` (805), `id_down.js` (437) and `ph_tick.js` (672) became
  folders; no unfenced module over 400 lines remains in `js/`.
- The `ph_tick` "deliberately unsplit" fence was lifted by ruling.
- `SunGravMap.update()` sat behind `if (_probe)` — turning the instrument on
  changed which code path the physics ran. Probe off: `sunMap=0, exact=2400`.
  Fixed: `sunMap=2400, exact=0`.
- Probe keys changed: `physics.tick.gravity` and `physics.tick.cleanup` no
  longer exist; `ms_maps.js` went 5 keys → 12. Readings under the old names
  are not comparable to anything after 1.008.
- Originals archived at `archive/2026/2026-08-10_tick-and-input-preSplit/`.
- [2026-08-12 · The screen is the accumulator](su_2026-08-12_the-screen-is-the-accumulator.md) — 1.011→1.012. Subdivision becomes a division; the rate strip bands at 60; partial refresh (two canvases, N regions) and Alpha Play ship as knobs. Two gates added. A generator ate 163 knob descriptions and was reverted.
- [2026-08-12 · The sheet became an output](su_2026-08-12_the-sheet-became-an-output.md) — 1.012→1.013. `styles.css` becomes generated from `css/` (24 parts, baseline hash, one link not 24); four injected stylesheets extracted to `css/widgets/` and inlined back by build, held identical by a scaffold gate. MemProbe ships and is wired. Opened by miscounting the injected stylesheets ten when they were four.
- [2026-08-12 · One render scape to 256 render scapes a second](su_2026-08-12b_one-render-scape-to-256.md) — 1.014→1.015. The piano's subdivision ladder goes 6 rungs → 24, topping at ×256; the cap was never the model, it was one row of chips, so the strip wraps and the board head becomes derived. A boot film runs under the loading veil. `check-css-identity` caught a hand-edit of a generated `styles.css` at close.
- [2026-08-12 · The control you cannot reach with an attribute](su_2026-08-12c_the-control-you-cannot-reach.md) — 1.015→1.016. The POCO showed WebKit's start-playback button over the boot film; it is a shadow-root control, so the pseudo-element is the only door. Entrance now gated on the `playing` event rather than a timer, with a one-pixel poster and remove-on-refusal. First 1.01x session opened by a screen instead of by Node.
- [2026-08-13 · The list that never recorded being read](su_2026-08-13_the-list-that-never-recorded-being-read.md) — 1.016, no bump. The Piano's ×N chips are temporal and have not divided the screen since 1.013; partial regions verified real to 16×16. The Post Process Buffer ships unwired, a scheduler and not a canvas, and its gate discovered that admission by cost alone admits 0 of 20 — the oldest waiter must always land, but no floor may override a region. `TodoBank` had shipped complete with no door at all; the TODO button reported as broken never existed. Todos gain a second axis — what would settle them, and when they were last examined — so CARRY now means old *and* unexamined. A markdown todo importer was measured at 29% precision and dropped.
- [2026-08-13 · Seven windows, one sheet](su_2026-08-13b_seven-windows-one-sheet.md) — 1.016→1.017. The Dark Window goes from one consumer to seven: the Check List, then five AI Console modals that had each grown their own copy of sheet, card and button row — four of them retyping the same `bst` string. Near-misses resolved by the sheet rather than by hand (three Check List colours, two sheet alphas, two warning inks). Ticked and armed become classes, not rebuilt colours. The gate refused an interpolated class name, correctly. A device finding opened and stayed open: stat widgets fit inside the GUI editor and are overgrown on the live page, with both builders computing provably identical geometry — `_frameAudit` ships as an instrument to name it.
- [2026-08-13 · The rule that was never there](su_2026-08-13c_the-rule-that-was-never-there.md) — 1.017→1.018. Opened on a device FRAME AUDIT reading `off by 2.0x2.0` and `box='content-box'`: the global `* { box-sizing: border-box }` had been silently dropped from the page since 1.016. One part authored with a balanced comment instead of the split convention left the next part opening on an orphan `*/`, and CSS error recovery swallowed the block that followed. Every gate was green because none of them read the sheet as a browser reads it — `check-css-parse.mjs` now does, and its section 5 catches the SILENT variant, which produces no parse error at all and which I committed myself an hour after fixing the first one. Windows eight to fourteen: ConsoleView (glass stays glass), the menubar (TAB_H stays JavaScript's), the History sheet and template picker (`hs_panel`'s six-colour private table gone), the trapped-shell alert and the session clock (two more palettes, on purpose, unchanged values). `#8fffbe` was not merged into `--win-ok-ink`. The gate caught four real faults and was wrong once, scanning prose. Nothing in 1.017 or 1.018 has been on a screen.
