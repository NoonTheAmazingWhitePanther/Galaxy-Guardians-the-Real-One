<!-- VERSION -->
# SYANIN 1.013 — Claude reference
Version line synced to 1.013 / 41013 on 2026-12-13; body last reviewed at the
1.012 close. Full readme: `readme.md`, **in the DOCS repo** (ru_07), last
**PAIRED at 1.012 / ordinal 41012**, verified by `check-constellation.mjs`. This file read
**SuperHorsePirate 1.020 / ordinal 21020** until 1.007 — two eras and a rename
behind, while carrying a warning about exactly this. Sync the version line when
it moves; otherwise edit only on architecture change.
## What this is
SYANIN. Browser soft-body physics engine. Vanilla JS, ES6
modules, Canvas 2D, zero dependencies. 595 modules, 63,000 lines.

## Reference device
POCO C71, ~$100 Android phone, no discrete GPU — the only device that
settles a performance question. Node proves code loads, not cost.

## Boot order
1. `AiTokenSetup/tokenRouter.txt` — boot manifest, session level
2. `CLAUDE.md` — 8 rules, 843 tokens, only file read every session
3. `docs/rules/` — nine files, on demand, ~830 tokens
4. Newest `docs/summaries/` file — live handoff
5. `brain/bx_map.list` → `bx_files.list` → one shard — ~4,000 tokens

## Repo shape
- Full-name folders, two-char file prefixes: `co_` core, `ph_` physics,
  `re_` rendering, `de_` debug, `pa_` panels, `ma_` maps
- `maps/static/` (built once) vs `maps/dynamic/` (loop-rewritten)
- Nothing deleted. Retired files → `archive/`.
- Every `x.js` has sibling `x.md`; code keeps one pointer per section
  (`// → rp_red.md#min-keys`). **`ru_09` — name the sibling before reading
  past `@role`; a missing one is a finding, not a shrug.**
  **Coverage was 430/453 in the DOCS repo, audited 2026-08-12.** Twenty-three
  have none: `js/physics/tick/` (9), `js/input/debug/down/` (9),
  `ai-templates/tp_*` (4), `co_atlas-ledger.js` (1). `split-file.mjs` does not
  write siblings for the parts it creates, so the debt is GENERATED and
  regenerates at every split.
- `// @role:` in the first eight lines. **455 of 455 as of 1.014.**
  `gen-brain.mjs` reads `// @role:` only — inside a JSDoc it is invisible.
- `set()` = human, `setMachine()` = automation, MAN tick gates the robot.
- Files >400 lines become folders; original path becomes a barrel via
  `getOwnPropertyDescriptors` (never `Object.assign`).

## The frame pipeline — rewritten in 1.011, read this before touching it
- **`vsyncFps` vs `paintFps`.** `vsyncFps` counts rAF callbacks — vsync
  availability. `paintFps` counts real presentations, incremented by
  `FpsCounter.paint()` inside the draw block. They are not the same number
  and were conflated as `realFps` until 1.011. `virtualFps` still exists,
  extrapolates from `RenderGov.frameSkip`, and is blind to the mask.
- **The beat is the slot count.** `RenderPulse.presentHz === slots ===
  ScreenGov.effectiveHz`. One key is one beat; one second is exactly `slots`
  beats; `interval = 1000/presentHz`. Rate = H × keysOn/slots.
- **`ladderHz` is the old `pulseHz` ladder, demoted.** It does not space the
  beat. Its lowest rung is the panel rate, which is why 30Hz used to paint 60.
- **`_beatAt(t)` carries a half-vsync tolerance** and is shared by
  `beginFrame` and `markRendered`. Without it, `floor()` drops 26% of beats
  under 0.4ms jitter when H equals the panel rate.
- **`markRendered` runs at the END of the draw block.** Delivery, not intent.
  ADAPT, M1 and RED all steer on that ledger.
- **Two overruns.** `overruns` = the paint blew its 1000/H window (share of
  `paints`). `slotOvers` = the callback blew its vsync slot (share of
  `frames`) — a lost callback, not a lost paint.
- **`AnimOps` advances per CALLBACK**, ruled by `check-animops` §9. Any play
  step must therefore divide by the PANEL rate, never `effectiveHz`.
  `re_sun-atlas._framesFor` is the worked example.

## Stylesheets — changed in 1.013, read `ru_10` before touching
- **`styles.css` is an OUTPUT.** Source is `css/`, 24 parts, built by
  `scripts/gen-css.mjs`. It opens with a `@gg-built` banner. Hand edits survive
  until the next close and no longer.
- **`css/_order.txt`** is the only authority on cascade order.
- **`css/_baseline.sha256`** is the hash of the pristine hand-written sheet
  (`da6bb94b…`). Builds are measured against THAT, never against the file the
  builder just wrote — that comparison cannot fail and so proves nothing.
- **One `<link>`, not 24.** A link tag is a round trip on the POCO.
- **Four injected stylesheets** live in `css/widgets/` and are written back
  into their JS literals by `gen-css-inject.mjs` — `cv_util.js`,
  `mb_mount.js`, `gm_keyframes.js`, `de_memos.js`. Not fetched: async
  injection can flash the console overlay unstyled.
- `check-css-extracted` holds those two copies identical. **It is a scaffold
  and comes down** when the literals stop being hand-written.
- **71 of 453 modules touch style at all.** The `.md` sibling law is NOT
  extended 1:1 here.

## Partial refresh — new mechanism, 1.014, read before touching the frame
- **One producer, four readers.** `re_renderer` calls `Partial.rects(w,h)` ONCE
  per frame. That list clips the accumulate, clips the scene, culls the bodies
  and bounds the blit. A second `rects()` call under NOISE returns a DIFFERENT
  set — the frame would clip one picture and copy another.
- **`beginFrame` is inside the clip.** It was outside until 1.014, so a partial
  frame still paid a full-screen fill and composite. The clip is set in DEVICE
  pixels under identity: the composite loop rewrites the transform per layer.
- **The trail's clock ticks per PRESENTATION.** Decay is raised to the region's
  age in beats, read from `Partial._last[]`, never derived. Under `+1` the age
  is `beatsPerPicture`; under NOISE it is not derivable at all.
- **THE TRAIL SURVIVAL LAW.** A trail dies if `beatsPerPicture > effDepth`,
  where `effDepth = trailDepth x (1 - fadeAlpha) x 2`. `setTrailDepth` clamps
  to 16, so effDepth ceils at 30.72. **No legal trailDepth carries a trail
  across a 64-region grid at fill 1.** Raise fill instead. RULING OWED.
- **The head turns once per PICTURE**, not per beat and not per region. Hold it
  wrong and a region reads a buffer it was never drawn on — background, and
  every trail vanishes.
- **Fill caps at half the region count.** At fill = N the whole screen is
  repainted every beat: the mechanism switched off by a control reading on.
- **The blit is K draw calls at fill K.** First place N reaches the call count.
- **ON DEMAND does not exist.** No chip, no knob value. A knob naming a mode
  the engine cannot enter is a lie the Manual then documents.
- `re_cull` is pixel-identical BY CONSTRUCTION: it removes work whose output
  the clip already discarded. `RADIUS_SPAN` 2 from the billboard bake span;
  `SCREEN_MARGIN_PX` 40 for blur, which is output-space and does not scale.

## Colour — one sheet, two mirrors, one door
- **`css/base/01b_window.css`** is the authority for anything the DOM draws.
  Three root triplets: `--win-accent-rgb 127,216,255`, `--win-body-rgb 8,12,20`,
  `--win-well-rgb 10,16,26`. Plus `--win-alert-*` (amber on brown) and
  `--win-rest-*` (green), which are deliberate and separate palettes.
- **Canvas cannot read a custom property at paint time**, so it keeps mirrors:
  `fp_paint.INK` for the Piano, **`js/debug/de_ink.js` for everything else**.
  Both are gated against the sheet.
- **`de_ink.js` is the one accent for twenty canvas files.** `accent(a)` is
  memoised per alpha — it runs per control per panel per frame, and a template
  literal would allocate on every call. `setAccent` drops the cache, which is
  how a live palette works at all.
- **`ink` is the verb.** `ink` reads, `ink violet` / `ink 200 120 255` sets,
  `ink reset` returns to the sheet. Persisted under `gg-canvas-ink`. **It is not
  a knob** — a knob has a governor that may steer it, and there is no AUTO for
  a colour preference.
- **`css/widgets/` holds four sheets that also exist as JS literals.** The JS
  still ships the bytes; `css/widgets/` is where they are EDITED. Edit the
  `.css`, run `gen-css-inject.mjs`, never hand-edit the literal.
  `check-css-extracted` holds the pairs byte-equal.
- **The split-comment convention**: opener at the tail of the previous part,
  closer at the head of the next. Both failure shapes are gated by
  `check-css-parse` — the orphan closer AND the silent swallow.

## Core systems
- **FutureCache** — physics integrated ahead, replayed byte-identical
- **QueOps** — deferred work, per callback, hard 12ms ceiling
- **The Paster** — loads modules one at a time, measures each cost
- **Maps** — grid the engine points at instead of solving the whole field
- **Fidelity Register** — REAL / APPROXIMATED / CACHED / STALE / SKIPPED
- **Work Wheel** — rendered-frames wheel vs clock wheel; split = dropped frame
- **GUI Materializer / Panel Port / AI Console** — as before
- **MemProbe** (`co_mem-probe.js`, new in 1.013) — the memory census, split by
  HOW the number is obtained. GRAPHICS reads AtlasLedger and does not recount.
  BUFFERS and VAULT are exact; **VAULT is localStorage at UTF-16 and nothing
  counted it before 1.013**. LISTS is `count × ITEM_BYTES`, DECLARED. The
  remainder against `performance.memory` prints as UNACCOUNTED. Canvas backing
  store is not JS heap and is excluded from that subtraction on purpose.
  OFF by default and free while off. Knobs `memProbeOn`, `memProbeMs`.
- **AtlasLedger** (`co_atlas-ledger.js`, new in 1.011) — the byte census.
  Reports, decides nothing. **`totalMB` is a FLOOR: 8 of 26 allocators
  report.** The other 18 are named in `check-atlas-census`'s UNCOUNTED list.
  `atlasCeilingMB` (96) is DECLARED, never measured.

## The screen side — new in 1.012
- **`re_partial.js` — partial refresh.** `partialRegions` (1 = off) cuts the
  screen into N regions; one is repainted per PRESENTED beat, the rest held.
  **Two canvases, N regions**: the destination canvas retains its pixels, so
  the second buffer already exists, and regions are sub-rects — raising N
  costs no memory. `MAX_REGIONS` 16. `rect()` floors the near edge and CEILS
  the far one; floor both and a device-pixel column belongs to no region and
  is never repainted. **Saves FILL ONLY — clipping stops the rasterizer, not
  the per-body loop.**
- **`re_alpha-play.js` — Alpha Play.** `alphaPlay` 1..255 (255 = off) is the
  alpha the finished frame reaches the screen at, so the screen becomes the
  accumulator. **Compositing is exponential**: `255/alpha` is NOT the frame
  count — at alpha 24 it is 57, at alpha 1 it is 1,412. Use `framesToFull`.
  **One blit per frame, never N**: N blits at `a` equal one blit at
  `1-(1-a)^N`, so the repeat is pure waste. **It saves nothing** and costs
  slightly more than an opaque blit.
- Both are wired through `Accumulator.flip(ctx, rect, alpha)` and decided
  ONCE in `re_renderer` before any pass.

## The Piano — the ladder opened in 1.015
- **`SUB_DIVS` is 24 rungs, topping at ×256.** It was six, ending at 8, and
  **that cap was never the model** — `RenderPulse` takes any integer and the
  pattern is a `Uint8Array(slots × div)`. What capped it was `simGeom`
  dividing one row of chips by the count. A layout limit read as a law about
  time for three artifacts. 256 is a CHOSEN ceiling; nothing computes it.
- **The chip strip wraps and the board head is DERIVED.** `FILL_ROW_Y` and
  `BOARD_HEAD_H` are gone as constants → `fillRowY(w, n)`, `boardHeadH(w, n)`,
  fed by `simGrid()` — the same shape `knobGrid`/`knobBlockH` already used for
  the header. At one row the arithmetic is the old constants exactly.
- **`simCell(g, i)` is the one row arithmetic**, asked by painter and pointer
  both. Same law as `subCells`, same file, same reason.
- **THE DENSE-BOARD WALL, unguarded.** The board draws and hit-tests one rect
  per sub-slot per key: ×256 across 60 keys is 15,360 `fillRect` a frame, and
  past ~×64 they are sub-pixel against `MIN_CELL` 16. Stated, not measured.

## The Piano — changed in 1.012
- **Subdivision is a DIVISION, not a rate.** `simFps = slots × div`.
  `simFps = slots × div`. An absolute list cannot work: 60 against 8 keys is
  7.5 sub-slots and no box divides into 7.5. `PS.subDiv` is STORED — deriving
  it as `simFps/slots` promotes every division to ×8 on a rate change.
- **`applyPatternToPulse` votes `on > 0`**, not majority. A beat that repaints
  one region IS a beat that drew.
- **22 screen rates, `SCREEN_MIN` 5**, in two declared bands with 60 always
  starting the second. Green marks 5..30 only — 34..48 are under 60 but
  untinted, because nothing has measured them saving anything.
- **`TITLE_H` is gone** → `titleH(width)`. The header wraps and grows.
- UNFIXED presets removed entirely; the constant-beat branch in `applyPreset`
  stays, because that is the model and not the buttons.

## Billboards — changed in 1.011
`DENSITY_RUNGS` is a √2 ladder that **rounds up**. Undersampling is
unreachable (min density/need ratio 1.0002 across all zoom × dpr × scale).
Sprite = `radius × 4 × density`, clamped 8…512. The 512 clamp is the only
surviving undersample and is counted as `DotAtlas.clamps`.

Canvas hysteresis: assigning `.width` reallocates **even when unchanged**,
so a held canvas is reused and its sub-rect cleared. **The blit reads
`cache.bakeSize`, never `bc.width`** — the canvas may be larger than the
sprite in it.

## The Dark Window — CSS, added 1.016, seven consumers at 1.017
`css/base/01b_window.css` is the token sheet every floating DOM window is
built from. **A consumer holds no colour, no radius, no shadow, no font** —
only class names and geometry that is genuinely state.

- Frame `.gg-win`, with `--modal` (centred, never dragged), `--card` (small,
  on a scrim), `--sheet` (full screen, no border or radius — a sheet that
  drew them against the screen edge would be drawing them off it).
- Regions: `__bar`, `__scroll` (a list), `__log` (a transcript — they pad
  differently), `__head`, `__body`, `__foot`, `__actions`, `__scrim`.
- Buttons are one `.gg-win__btn` plus a weight: `--primary --ghost --big
  --grow --danger --idle --armed`.
- **State is a class.** Ticked, armed and bad are `--done`, `--armed`,
  `--msg--bad` — never a colour rebuilt in the builder from a variable that
  has since moved.
- **A class may not be interpolated.** `` `gg-win__msg--${face}` `` cannot be
  checked against the sheet, and checking is all the gate does. Name the
  constants.

Consumers at 1.020: `ai_shell`, `de_check-list`, `sh_confirm`, `sh_paste`,
`ai_profile`, `cy_panel`, `cy_import`, `hs_panel`, `ai_templates`,
`ui_webview-warn`, `ui_session-clock`. Register a new one in
`check-window-css.mjs`'s CONSUMERS or it is not checked. Modules that were
LIFTED rather than converted — they hold no colour at all — go in LIFTED:
`mb_mount`, `mb_fill`, `mb_bind`, `mb_hotkeys`, `cv_shell`, `cv_sync`.

`styles.css` is GENERATED from `css/` by `gen-css.mjs`. Never hand-edit it.
A rule change moves the joined hash, so `css/_baseline.sha256` is bumped in
the same commit with a line saying what changed — `check-css-identity` fails
otherwise, and that is the gate doing its job, not a nuisance.

## The stylesheet — read this before touching `css/`
`styles.css` is GENERATED from `css/` by `gen-css.mjs`; never hand-edit it.
`css/_order.txt` is the cascade order, `css/_baseline.sha256` is the hash
plus the reason for every deliberate bump.

**THE SPLIT CONVENTION, AND ITS FOOTGUN.** A section header is split across
two files: the `/* ====` opener lives at the TAIL of the previous part, the
`==== */` closer at the HEAD of the next. That keeps the join byte-identical
and it makes **both ends of every part dangerous**:
- a part that opens with its own `/*` closes the previous opener early and
  leaves the next part opening on an orphan `*/`
- anything appended AFTER a part's trailing opener is swallowed by the next
  part's closer and vanishes with **no parse error at all**

Both cost a version each. `check-css-parse.mjs` refuses both, reads the
joined sheet with `css-tree`, and names two rules that must survive by name.
**Run it after any `css/` edit.** `check-css-identity` cannot see either
fault: it proves bytes, not CSS.

Widget sheets in `css/widgets/` are injected by JS, not in the cascade;
`gen-css-inject.mjs` writes them back into their module and
`check-css-extracted` holds the pair equal. Edit the CSS, never the string.

## Windows — sixteen on the sheet at 1.020
`css/base/01b_window.css` is the Dark Window: one palette, `gg-win__*`
classes, `check-window-css` (466 PASS) holding every consumer to it.
- **Three palettes exist on purpose.** Blue is chrome. `--win-alert-*` is
  amber on brown — the shell has your work. `--win-rest-*` is green — stand
  up. `#8fffbe` is NOT `--win-ok-ink`; do not merge them.
- **`.gg-win--banner` is a shape, `--alert` / `--rest` are skins.**
- **Never assemble a class name by interpolation.** The gate rejects it and
  is right to: a name that exists only at runtime cannot be checked.
- ConsoleView keeps its glass and its own whites; only accent and amber are
  claimed. Its tab strip moved at 1.020 — **and so did `cv_sync`**, which was
  assigning two style properties per tab per page change. Styling by property
  assignment is still styling and survives a cssText-only test.
- `mb_bind` and `mb_hotkeys` converted at 1.020; the menubar has no cssText
  left. **KeyHealth still owns its four colours** — the rows publish them as
  `--kh-fill/line/text` rather than the sheet copying them.
- `fp_paint` is a MIRROR, not a consumer: canvas cannot read a custom property
  at paint time. `check-window-css` section 5b reads all fourteen Piano files,
  not just the `INK` block — section 5 read only the block and was green for
  two sessions while `fp_piano` stroked the window with the stale accent.

## Shipping gate — THE CHECK
Node-green ≠ complete. THE CHECK runs on-device. AI Console → 🛡️ THE CHECK.
Cold/unplugged, ~20min rests. Gate: `node scripts/check-the-check.mjs`.

`ZIPSTAMP.txt` order: version → what changed → gates+run-counts → what's
still unmeasured, stated plainly. Version comes only from
`scripts/bump-version.mjs`; `VERSION.txt` comes from `gen-constellation.mjs`.

## Key scripts
- `gen-css.mjs` — builds styles.css from css/. Then `gen-css-inject.mjs`
- `gen-brain.mjs` — LAST at close, after every other file
- `gen-constellation.mjs` — writes `VERSION.txt`, `INDEX.md`, `index-repo.html`
- `gen-comment-split.mjs` — generates `.md` siblings from prose in the `.js`
- `gen-tree.mjs`, `gen-index.mjs`, `check-anchors.mjs`, `split-file.mjs`
- **Gates need `acorn` and `gpt-tokenizer`** — `npm install --no-save`

## The loading veil carries a film — 1.015
`index.html` holds a muted looping `<video>` (`assets/veil/ve_boot-loop.mp4`,
699KB, no audio track) behind the veil's two words, with a scrim over it.
**A video and not a sprite strip on purpose:** the veil exists precisely while
the Paster owns the main thread, so the cover must not compete for it. No
teardown — `gm_tick` removes the veil and the video is a child. Decode cost on
the POCO is UNKNOWN. In landscape `object-fit: cover` crops the subject out.

**THE START-PLAYBACK BUTTON, closed in 1.016.** The POCO showed WebKit's
black-and-white circle-triangle over the film for ~1s. It is a SHADOW-ROOT
control: not markup, not in the DOM, no attribute removes it and no z-index
sits above it. Only `::-webkit-media-controls-*` reaches it. The film now also
starts at `opacity: 0` and fades in on the element's own `playing` event
(`.gg-live`) — NOT a timer, because a timer is a guess about the one cost
nobody has measured. `play()` rejection REMOVES the video, falling back to the
plain 1.014 veil rather than a dead element the shell can decorate.

**`styles.css` IS GENERATED — edit `css/`, never the sheet.** This was learned
again in 1.015 by editing the sheet; `check-css-identity` caught it at close
(8 PASS / 1 FAIL, "not stale"). After a real rule change, bump
`css/_baseline.sha256` in the same breath.

## Status
**1.010 was the first device artifact of era 2. Nothing since is one.**
Every figure in both is Node or arithmetic: the paint counter, the rate table,
the −87% ladder saving, the churn figures, the region tiling, the convergence
table, the wrap widths.

`check-bake` 19 PASS / 0 FAIL. `check-partial` 169/0 and `check-alpha-play`
27/0 are new in 1.012. Standing four run 3/3 consecutive clean at close.

**Gates at 1.020 close, all 3/3 consecutive clean:** `check-canvas-ink` 82/0
(new), `check-window-css` 466/0, `check-css-parse` 60/0, `check-css-extracted`
12/0, `check-css-identity` 9/0, `check-free-names-ast` 460 files · 0 free,
`check-boot-graph` 6/6. **27 mutation tests fired. One (M20) could not fail —
Node has no `localStorage`, so the write it tested was a silent no-op — and was
rewritten with a recording stub until it could.**

**NOTHING IN 1.017, 1.018 OR 1.020 HAS BEEN ON A SCREEN.** Not one pixel.
Fourteen windows changed appearance across 1.017–1.018. 1.020 changed every
canvas panel, control, slider, dropdown, knob, checkbox, colour picker, the
panel master, the router's selection chrome, the debug renderer, the selection
tool, the AIMS overlay and the dormancy witness — 20 files, one accent, three
units on two channels. Every figure in all three is Node arithmetic.
`ink` in the AI console is the fastest way to end that.

**OPEN DEVICE FINDING (1.017).** Stat/Reading widgets fit inside the GUI
editor and are overgrown on the live page — the box, not the text.
`ge_widgets._makeViewWidget` and `gm_widgets._viewWidget` compute provably
identical geometry, so the disagreement is between arithmetic and layout and
no further reading will name it. `gm_tick._frameAudit` ships as the
instrument: one rect read per widget per BUILD, silent unless the DOM
disagrees by over a pixel. **Temporary — delete it and its one call site the
moment the cause is named.**

**`scripts/check-knobmanual-surface.mjs` is DEAD** — it reads
`/tmp/orig_km_src.js`, a one-shot split-equivalence artifact that no longer
exists. It throws ENOENT, not FAIL. Archive or rewrite; it is not a gate.

No unfenced `.js` over 400 lines in `js/` — ENFORCED by `scripts/check-line-cap.mjs` since 1.008, not asserted. Two files are FENCED, not clean: `ai_world.js` (537) and `de_benchmark.js` (521). Still over, outside the
convention: `scripts/split-file.mjs` 423, `scripts/gen-todo-split.mjs` 402.
**The 400-line law has a gate.** `check-line-cap.mjs`, three live mutations. The canonical fence marker it needed is `// @fence <reason, 24+ chars>` in the first 25 lines. Prose in `@role` is not a marker and never was — that is why the law had no gate for four artifacts.

**Probe keys changed in 1.008.** `physics.tick.gravity` and
`physics.tick.cleanup` no longer exist. Nothing before 1.008 is comparable.

No prime goal exists; `to_todo.md` (DOCS repo) line 6 says restate it.

Low-Hz power savings: unverified hypothesis. Say "plausible," not "true."

## DO NOT RUN gen-knob-info.mjs
It rebuilds `de_knob-info.js` from inline comments in `gv_knobs.js`.
`gv_knobs.js` carries **2**. The file holds **167**. The other 165
descriptions exist ONLY in the generated file — which says never edit by hand
and which the generator overwrites. Running it in 1.012 destroyed 163 lines;
they were restored from the upload.

**`ru_09` now carries THE GENERATOR LAW:** before running any generator, ask
whether its input contains everything the output currently holds. If no or
unknown, it is a deletion tool.

## Rulings owed by Noon at 1.020
0. **The dense-board guard.** Below ~2px per sub-slot, stop drawing sub-slots
   individually — one block per key with the count printed, one hit target.
   ~20 lines across `fp_rects`/`fp_board`. Held because it changes what a tap
   means. Without it the top of the ladder is a trap with a chip on it.
0b. The boot film in landscape — leave the crop, letterbox, or cut a 16:9.

### New at 1.020 — the palette five, written up in `to_todo.md`
P1. `cf_config-overlay.ACCENT_COLOR` + `cf_config-index`'s SAFE_FALLBACK still
    spell `130,210,255`. Migrated, then REVERTED: the first feeds
    `--accent-color`, which `01b_window.css` says is a separate ruling with a
    wider blast radius; the second is the fallback, and a fallback that imports
    is not a fallback. Named exemptions in `check-canvas-ink`, printed every run
P2. The Piano's two strokes — `INK.frame` 0.70 and `INK.edge` 0.72 on one rect
P3. The menubar's unbind red `255,107,107` and bind green `127,255,170` — no token
P4. KeyHealth's four colours — tokens, or stay JS-owned for the canvas keyboard
P5. Which of the 54 colours painted outside `INK` are semantic rather than drift

### Before the Piano DOM migration can start at all
P6. AimsCast → native touch (§8) — a behavioural change, not a styling one
P7. `ru_01` — the Piano's chrome repaints every frame; removing that cost is
    the point AND is the instrument changing the experiment
P8. `fp_rects.js` exists to stop geometry being written twice; the migration
    splits painter and pointer across two models

### Carried from 1.012, none closed this session
1. `ResolutionGov`'s signal axis — budget fixed, axis still callback spacing
2. `anim.tick` placement — §9 forbids the alternative that measured equal
3. "Halve the Hz if it doesn't fit" contradicts both existing byte budgets
4. The 18 uncounted allocators — bake or scratch. `ui_bake.js` first
5. The atlas ceiling — the POCO has to vote
6. `gen-knob-info.mjs` — backfill 165 comments into `gv_knobs.js`, or archive
   the generator. `ru_03` says archive, never delete
7. `check-knobmanual-surface.mjs` — dead gate, archive or rewrite
8. Alpha Play × partial refresh — `framesToFull` does not account for a region
   only being blitted on its own beat. Named finding, unresolved
9. The dirty map — Dormancy is the source of truth, the starfield keys on the
   camera, and it pays nothing at 160 live bodies. Its own session
