<!-- VERSION -->
# FLYING GREEN🍀🥷 1.000

*Stamped 2026-08-18. Previous readmes live in `docs/archive/readme/`.*
*PAIRED with the work repo at ordinal 31000, checked by*
*`scripts/check-constellation.mjs --repo`, which refuses a one-repo run*
*without `--solo`.*

*ERA 3. SuperHorsePirate closed at 1.023 / ordinal 21023 and the serial resets;*
*the ordinal never goes backward, which is what the era digit is for.*
*`VERSION_PAD` stays 3 deliberately: a 4-digit pad would move*
*`normalizeOrdinal`'s threshold from 10,000 to 100,000 and silently rewrite*
*every historical ordinal — 21023 becomes 121023, and Game Changer's 30003*
*becomes 130003. The ledger is append-only; a wrong line is unrecoverable.*

*Note: `docs/archive/readme/` has no entries for 1.007–1.019 — see to_todo V.2.*
*1.023's readme WAS archived, by hand, before the bump.*

# Galaxy Guardians

> **AI / new contributor: read `AiTokenSetup/tokenRouter.txt` FIRST.**
> It is the boot manifest. It states this session's level and the read order,
> and nothing outside it is read at boot.
> **Measured boot cost: 13,634 tokens** (Anthropic tokenizer, 2026-07-28 —
> not a byte estimate). The single-file book it replaced was 29,472.
> The rules live in `docs/rules/` **in the WORK repo** (ru_07) — nine files,
> ~830 tokens, read on demand and never at boot.
> **History:** `docs/summaries/su_index.md` — every session, five lines each.
> The newest file in `docs/summaries/` is the live handoff.
> Where every file lives: `brain/bx_files.list` (451 modules, path + exports + role).
> Navigation: `brain/bx_map.list` first — it names which shard answers what.
> **Nothing in this repository is ever deleted — see `ru_03_archive.md`.**
>
> **This is the DOCS member of the constellation.** It holds prose: every
> `js/**.md` sibling at its original address, `docs/` minus the rules, and this
> file. The code lives in WORK at identical paths. Both members carry ordinal
> **21011** and are PAIRED. A member whose ordinal differs is UNPAIRED, not
> behind, and any result quoting the pair is void until they move together.

---

## STATUS — 1.011

**The frame pipeline was rewritten.** The engine can measure its own paint rate
for the first time, and the beat is spaced by the rate you select rather than by
a ladder whose lowest rung was the panel.

- `realFps` counted rAF callbacks — vsync availability, not frames delivered.
  It is now `vsyncFps`, and `paintFps` counts real presentations.
- `RenderPulse.presentHz` is the beat: one key is one beat, one second is
  exactly `slots` beats. Selecting 30Hz used to paint 60. It now paints 30.
- `floor()` on a beat grid matching the vsync grid was dropping **26% of beats**
  under realistic jitter — a 60Hz target delivering ~44fps, present since the
  pulse was written and invisible until paints were counted.
- A 2-second baked loop was playing in **half a second** at a 15Hz present rate.
- `DENSITY_RUNGS` is a √2 ladder that rounds **up**: −87% billboard bytes at the
  default view on dpr 1, and undersampling is unreachable.
- `co_atlas-ledger.js` is the engine-wide byte census. **`totalMB` is a FLOOR —
  8 of 26 allocators report.**

**Nothing in 1.011 touched hardware.** 1.010 was era 2's first device artifact;
this is not a second one. Every figure is Node or arithmetic.

### Stale in this file, named so it is not quoted

The body below still describes the pre-1.011 pipeline in places, and the
`js/**.md` siblings for `co_render-pulse`, `mn_loop`, `re_renderer`,
`re_accumulator`, `gv_screen`, `gv_render`, `de_fps-counter`, `co_anim-ops`,
`re_sun-atlas`, `re_dot-atlas` and `re_dot-atlas-renderer` are **stale, not
missing** — they still call `pulseHz` the rate mechanism and `realFps` the frame
rate. Bringing them current is owed prose work.

---

<div align="center">

# 🌌 Galaxy Guardians: The Real One

### *Every webpage is a universe. Every universe has invaders. Invaders are fun to shoot at.*

**A browser-based soft-body physics engine, hand-built on a \$100 phone.**

`HTML5` · `Vanilla JavaScript` · `ES6 Modules` · `Canvas 2D` · `451 modules` · `45,501 lines` · `WASM & Web Workers reserved`

> *Fun first. Education always. Explosions eternal.*

**THE PRIME GOAL: 160 planets at a constant 30fps on a POCO C71.**

*Restated 2026-07-29 (GG435) on measurement, not ambition. At 60Hz the only frame times
that exist are 16.7 / 33.3 / 50 / 66.7ms. The measured model is `frame_ms = 22.2 + 5.48 ×
substeps` — the base alone is past the 16.7ms cliff with zero physics, and the empty screen
runs an 18.5ms period with only 6.3ms of JS. 160 planets at 30 constant is reachable today
at 1 substep (29.5ms). 60 constant is not reachable on this device at any body count.
The goal is the BEAT: even 30 reads far better than 30 jittering to 15.*

**THE SCALE IS DECLARED.** `js/core/co_scale.js` states what one pixel is worth
in metres, one mass unit in kilograms, and one engine second in real seconds —
derived live from the engine's own constants, never hard-coded. The star it
implies is our Sun: mass, radius and density all at 0.0000% error, with orbital
periods matching Mercury, Earth and Jupiter to four digits. Ask the engine
yourself with the `scale` console verb.

That one line is the whole thesis. The POCO is a \$100 Android phone with no
discrete GPU, and it is not a compromise target — it is *the* target, because
an engine that only runs well on good hardware teaches only the children who
already have good hardware. Every architectural decision in this repo was
argued from a measurement taken on that device. **The POCO votes.**

</div>

---

> **New here?** Read `AiTokenSetup/tokenRouter.txt`, then `docs/newRules/`,
> then the newest file in `docs/summaries/`. That is the working agreement
> and the real history.
>
> **This block used to name the latest session by hand, and was three sessions
> stale. A hand-written list of the newest thing rots — see `nr_01` O.5.
> `docs/summaries/su_index.md` is the registry, regenerated at every zip.**

---

## 🇮🇳 WHY THIS EXISTS

**Clean skies. That is the reason. Everything else in this document is method.**

The numbers are not ours and are not softened:

- The Lancet Countdown attributes **more than 1.7 million deaths in India in
  2022** to PM2.5 exposure — close to a third of the global total.
- **Around 752,000 of those were fossil-fuel related. Coal-fired power
  generation alone accounts for roughly 298,000.**
- The cost is put at about **$339 billion, ~9.5% of India's GDP.**
- The Air Quality Life Index puts the average cost at **3.5 years of life
  expectancy** — more than twice the impact of malnutrition.

India is where the burden is largest in absolute terms. It is not alone:
China, Pakistan, Bangladesh, Iran, Nepal, Mongolia, Brazil, Russia and the
United States all carry versions of the same bill.

### And the honest part, because this project does not skip it

**A rendering engine does not clean the sky.** The dominant sources are coal
power, transport, household solid fuel and crop burning, and nothing in this
repository touches any of them directly. Claiming otherwise would break the one
rule everything else here is built on.

**What it touches is electricity demand, and there the link is not decorative.**
Coal-fired generation is the single largest fossil contributor to those deaths.
Every watt a screen does not draw is a watt a grid does not have to make, and
ICT sits at roughly 4–6% of world electricity with **user devices consuming
more than networks and data centres combined.**

**The leverage is not one phone. It is every frame, on every device, forever.**
A peak cost is occasional; a floor is paid always. That is why the ~32ms
load-independent floor measured here matters more than any peak, and why a
render pulse that holds a steady 15Hz with tweened motion — costing roughly a
quarter of the swap-composite-present work of 60Hz — is the whole thesis.

And **~36% of the ICT footprint is embodied**, spent before a device is ever
switched on. Which means the founding premise of this project was always two
arguments in one coat: *the same simulation should run on a cheap phone as on
an expensive one* is an equity claim **and** a carbon claim. Every device kept
useful for another two years is a device nobody had to build.

**None of the power claims here have been weighed on hardware yet.** `power`
reads %/hour and has never run beside a 60Hz control. Until it does, the
correct word is *plausible*. One run settles it, and it is the next thing.

---

## 🏴‍☠️ The Short Version

Spawn planets. Break planets. Fling them at a sun. Watch soft-body blobs
wobble, collide, tear into loose particles, and leave phosphor trails across
the void — **on an entry-level Android phone.** Then open the debug surface and
*tune the universe live while it runs.*

This isn't a demo that only works on a gaming rig. It's an engine that earns its
frame rate by being **clever instead of expensive** — and the cleverness is the
whole point.

---

## 📱 Built on a POCO C71 — a quick, honest review

The POCO C71 is a **~\$100 phone** — cheaper still if you walk into a shop and
buy it off the shelf instead of online. Entry-level SoC, modest RAM, an LCD
perfectly happy at 60–90Hz, storage that is real but not fast, a battery that
sips. It is the phone a family buys a kid. It is not a developer machine.

That is exactly why it is the machine.

The whole engine is **authored, committed, and pushed from this phone** in Spck
Editor / Acode, with two free apps and no build step. Every optimisation in here
exists because this device demanded it — the frame budget is not theoretical,
it's the POCO's. When the code says *"the POCO holds the deciding vote,"* that's
literal: no performance decision counts until it holds up here.

**Verdict:** a \$100 phone runs a live-tunable soft-body physics simulation with
a real debugging layer. The barrier to building real software was never the
hardware. This repo is the proof.

---

## 🔋 THE 15Hz THESIS — why the frame rate is a power argument

Most engines treat a low refresh rate as a failure state to escape. This one
treats it as **a surface to serve properly**, and that changes what the engine
is for.

A 60Hz panel is not the only screen worth drawing to. **Ink, e-paper, and 15Hz
reflective displays** have been cheap for decades — the solar-powered calculator
is the proof, and it never needed a battery. A screen asking for fifteen updates
a second is a screen a small photovoltaic cell can drive indefinitely, indoors,
with no charge cycle and no waste heat.

So the engine is built to **feel fluid at 15fps rather than apologise for it.**
Three mechanisms do that, and all three already exist here for other reasons:

- **Automatic frame skipping** — the beat is fixed and the draw is reserved off
  the top; work that does not fit is deferred, never dropped silently.
- **Tweening across the gaps** — the frames that were not drawn are *filled*,
  not missed, so motion reads as continuous even when the panel is not.
- **FutureCache running ahead** — physics is integrated in advance and replayed
  byte-identically, so the picture is known before the screen asks for it.
  Roughly five seconds of lookahead is the working target.

The result is a Game-Boy refresh rate that feels better than a Game Boy did,
because the gaps are composed instead of stuttered. The same trick that makes a
\$100 phone comfortable makes a **supercomputer idle while it presents** — the way
a render engine sits still on a finished frame instead of burning the room down
to re-derive it. Less memory, less CPU, less GPU, less disk, less heat, lower
peaks, smaller loads.

**The economy argument is the education argument again.** A device that sips
power is a device a school can afford to leave on.

---

## 🎓 Why this exists — education, and why the monetization is real

The mission is **educational equity**: show that a child on a budget phone, with
no prior code knowledge, can **study, build, and distribute** real software —
and learn the whole modern web stack doing it. `HTML`, `CSS`, `JavaScript`,
`ES6 Modules`, Canvas, and the deeper craft: frame skipping, physics skipping,
lerp and interpolation, keeping delta time **right and tight**, ticks and list
iterations you can step by hand, benchmarks passed frame to frame.

With an AI tutor beside them, that self-study route is genuinely walkable — you
can ask *why* a frame was skipped and get an answer, then watch it happen on the
wheel. Build tons and present some, or build tons and present tons.

**On the money — and this is the point that's easy to get wrong:**

The monetization is real *precisely so that children don't have to handle money
often.* School comes first. Money is everywhere, always, and you have to earn it
to get it — that's a lesson, not a shame. This project is the simplest way to
**study that lesson together**: build something real, understand how value is
made, see distribution work end to end — without turning a child into a cash
register. The point isn't income. The point is that a kid learns *how it works*,
once, cleanly, and gets back to school. Money available; attention protected.

Free. Open source. Runnable on the cheapest phone in the shop.

---

## ⚙️ What's actually in the engine

**Live tuning & debugging.** A whole debug surface you swipe through in pages
(rendering, physics, input, updates, cycles, config, panels), every knob live,
every number measured. Turn the universe's dials while it runs.

**THE FIDELITY REGISTER — is the physics real, right now?** Type `fidelity` in
the AI console and the engine tells you, per channel, which of five states it is
in: **REAL** (exact, this tick) · **APPROXIMATED** (cheaper model, trade stated)
· **CACHED** (byte-identical replay of a tick that *was* real — not a lie) ·
**STALE** (an old truth reused) · **SKIPPED** (a hole). Most engines make these
trades silently. This one shows them, because *"physics can be what the user
wants"* is only true if the user can see what they currently have. **A channel
with no counter reports UNKNOWN, never 100%** — the register names its own blind
spots in its own output. And `fidelity test` proves the instrument before you
believe the instrument.

**The Work Wheel.** Two wheels under the debug button — one counts rendered
frames, one counts the clock. In step, you see one wheel; a dropped frame splits
them. It also learns your device's *real* sustained frame rate (the RGV) and
offers to hold the engine to it. Seeing one = one; seeing two = wrong.

**The Paster.** Existence is *pasted* — modules and panels load one at a time on
a chosen path, never in one blocking lump the browser can punish. And it
**measures the price of each thing it loads**, so you know exactly what costs
what. WASM and Web Workers join the tail of the same conveyor.

**Maps.** The core idea. A map is a grid that lets the engine **point at one box
instead of solving the whole field** — cheaper physics, rendering, input, debug,
all at once. Maps come in **static** (built once, frozen — sun gravity, sun
heat) and **dynamic** (rewritten in the loop — a nova reshapes gravity and heat)
and are kept strictly apart: blend them on *read*, never merge on *write* (see
`docs/newRules/nr_01_orient.md` O.10). Maps are how every snapshot — of data, graphics, rules,
moderation — gets faster.

**The GUI that arranges itself.** The 4th debug face is a grid editor: every
button in the game — triggers, mode packs, even individual governor knobs
harvested straight from the panel definitions — can be placed, grown, split,
and saved **per mode**. Then THE MATERIALIZER makes those layouts *be* the
GUI: enter Painting and the screen wears Painting's buttons; enter Selection
and it wears yours. The old hardcoded buttons still exist — as a hidden
failsafe reserve, one error away and never in view. One gesture law
everywhere (tap acts, long-press switches mode — even while off), one fade
tween, one long-press constant, one debug door that never moves. Export your
layout as JSON, hand it to another device, it lands on that screen's tracks.

**THE PANEL PORT — canvas panels living inside HTML.** A placeable widget that
hands a `<canvas>` to `PanelPort.claim()` and then carries **real debug panels
inside an HTML grid cell**, fitted, grouped and scaleable. The panels are not
rewritten as DOM: the same `renderPanel()` that draws them on the sky draws them
into the cell, and a ported panel *leaves* the sky, so it is never in two places.
Release the port and every panel goes home. **HTML owns *where*. Canvas owns
*what*.** Both routes stay available — panels loose on the sky in tuning mode, or
panels fixed to the screen as an HTML surface loaded at startup, whichever the
user wants. See `js/ui/maps/ma_panel-port.js`.

**THE CHECK LIST — the TODO trigger.** A droplist button opens a rectangle of
framed rows: everything the last session built and could not run, *inside the
running app*, with a tick that strikes the row through. Refilled at every zip and
never empty (`nr_05` C.9). It exists because a checklist on another screen, in
another app, on a phone where switching apps loses the running simulation, is a
checklist that does not get used.

**The beat.** Rendering is a fixed heartbeat, not a race. The draw is measured
and reserved off the top of every frame; everyone else bids for what's left,
under a ceiling that is a **law rather than a knob** — nothing may bid the beat
away. And because fps *saturates* once the beat holds (60 is 60, however much
better the engine gets), the real progress meter is **headroom**: the
milliseconds the beat didn't need. More valid work inside the same 16.7ms is
the number we chase.

**Phosphor for free.** Trails persist through an accumulator that costs **two
full-screen blits per frame at any trail length** — an exponential decay that
composes incrementally, instead of rebuilding a sixteen-layer stack every frame
to reproduce something the previous frame already had. Sixteen buffers became
two; long dreamy trails became free.

**Panels read, the console manipulates.** Panels are for looking at. Every knob
lives in one place — a searchable, collapsible console where each subject also
takes your own pinned notes, saved without a save button.

**Where it's going** (see `docs/thoughts/` + `docs/todo/`):

- **Pages within pages.** Every layout page gets its own attached sub-pages, so
  a workspace is designed rather than inherited — and the Normal Canvas View
  earns the same page system the debug faces already have.
- **Maps as 8-layer textures** — like a 3D material's 8 texture stages. Blend
  the layers and you're **shading**, on the CPU, as data (skip & slide,
  pixel-to-pixel). Shader files become config for our own blend pipeline. This
  is the bet that removes the discrete GPU from the critical path — the low-end
  device isn't a compromise, it's the target. WASM is the lever.
- **QueOps** — the master kernel, growing toward a CUDA-core-like idea: split
  rendering into benchmarks and pass them frame to frame. Web Workers async and
  synced, iterated line by line in a loop.
- **Screen Memory / the Real-Time Z.** Show your **last result first** — a
  last-known screenshot blitted instantly at boot — then paste the real modules
  in behind it. All known graphics are already "cached" as the picture you're
  looking at; whatever happens now is **post-processing of what you already
  see.** An ISO-like image that loads in a second and behaves like a complete
  fresh studio: online, free, open source. A website — or a video — recaptured
  second by second in real time. *X to the Z. The Real-Time Z: the finished
  result, presented as the last time you used it.*
- **A paint app** — the soft-body sim as a brush; export to image formats, quick
  share. Art comes out of the physics.
- **The brush engine** (`docs/todo/js/rendering/`) — the end game the paint
  app was always pointing at. A blob drawn small *is* a pixel, so cache its
  appearance, share one brush across every planet that looks alike, and play it
  as a strip. Push that far enough and the entities stop being entities: they
  become brushes, and a frame becomes a **painting** repainted only where
  something moved. Fewer draw calls, near-free frame skipping, and the same
  pixel lattice the maps already live in.
- **Evolution as a teaching surface** — selection, drift and inheritance running
  live on the same lattice as everything else, for the School pages. Parked as a
  research question, not a build: see `docs/thoughts/`.

### 🤖 The AI Console — the device answers for itself

A chat box you place on the GUI grid like any other widget, with a prompt line
and a row of piano keys. **Every key is a command**, and tapping it types the
command — so the whole vocabulary is visible and thumb-reachable rather than
hidden behind syntax you have to already know.

It exists because of a specific problem. This engine is built on a phone, and
the POCO is the only honest voter on every performance question. A collaborator
reading the repo — human or AI — can only **infer**, and inference is
confidently wrong often enough to burn a whole session. The console closes the
loop:

> **command in → the POCO runs it → one copyable block out**

`probe` measures frames and prints a report. `ab <knob> <a> <b>` runs a knob at
two values and prints the measured delta, so an argument becomes a number.
`coverage` audits the profiler itself. `bands` splits a frame into the part your
code owns and the part the browser does. `sweep` moves every knob and reports
which ones changed **nothing** — a knob that moves no milliseconds is dead
wiring. Paste a whole list and it runs them in order; EXPORT saves the run as a
text file.

Recipes are named intents — *Eye Aid*, *Lowest Quality*, *Force 60*, *Load
Ladder* — and each one is written **in the command language**, not in code. Tap
a chip and watch the lines execute: the recipe is also the tutorial, and it is
the same tutorial for a person and for a model.

Developer prompts for now. The verb table is already a tool schema, so agents
and MCP are a transport problem rather than a design one.

---

### 🛡️ THE CHECK — the run that makes a zip complete

> **⚠️ THIS SECTION IS LIVE AND WILL GO STALE. THE CHECK changes every time a
> new controller, knob or lane is added — an arm that is not in it ships
> unmeasured, which is the exact fault it exists to prevent. When you change
> `js/debug/maps/ai-recipes/rc_check.js`, change this section in the same
> breath, and run `node scripts/check-the-check.mjs` before shipping either.**

**The law, added GG443:**

> A zip is not complete because the gates are green. The gates run in Node and
> prove the code *loads*. **THE CHECK runs on the device and proves what it
> *costs*.** No complete platform zip without a fresh CHECK and its Ms reported.

This is not a preference. GG442 shipped six defect fixes, four mask controllers
and an entire version scheme on Node evidence alone, and closed with the
sentence *"No device run. Every number in this document is from Node."* The
stamp body was three artifacts stale. Nothing in it was wrong — and nothing in
it was **known**, either. On a server this is a cron job. Here it is one chip
and twenty minutes.

#### What it declares

| | reading | source |
|---|---|---|
| **DEVICE NEED** | what this hardware costs at 0, 85 and 140 planets, and therefore what LOD and `renderScale` it needs to hold 30fps | the `ms-0/85/140` rows and the two `floor` calls |
| **BATTERY NEED** | %/hour and hours-from-full at this load | `power`, called at both ends |
| **RESKIP %** | `(60 − keysOn) / 60` — the share of the beat grid this device refuses to paint, under each of the four mask arms | `mask` |

The run prints these rows. It does **not** synthesise them into a paragraph,
and it should not: the reader writes the declaration into the stamp. Device
measures, human carries, model reads. A verb that wrote its own conclusion
would be inference wearing a measurement's clothes.

#### How to run it

1. **Cold and unplugged.** A charging phone both refills itself and sits
   against the SoC as a heat source. `power` will return `UNKNOWN` and say so.
2. Open the AI Console. Tap **🛡️ THE CHECK**, or type `run the-check`.
3. **Put the phone down for ~20 minutes.** Every `rest` in the script is
   load-bearing: a hot POCO resolves 9.5ms and a rested one 1.4ms — a 6.9×
   swing in what the rig can even see.
4. The transcript comes back through `→ CLAUDE`, or as `export` files.

#### Why it is long

Four reasons, none of them padding. **Battery is a difference, not a sample** —
level comes in whole percent, so a ten-minute run divides a rounding step and
calls it a rate. **Controllers need phases to close** — ADAPT decides every 3
seconds, M1 needs 5 paints behind a verdict; a short window reads the *starting*
mask and writes it down as the settled one. **Heat is the binding budget.** And
**the floor is read twice**, top and bottom: if the two disagree the device
drifted across the run and everything between them is suspect. A run that
cannot detect its own drift cannot be trusted to report anything else.

#### When share does not work

It often does not, and the run is designed around that. **Each `run ms-*` ends
in its own `export`, and so does THE CHECK** — seven files, not one. If share
fails, if the browser dies at minute eighteen, the earlier files are already on
disk. Look in your Downloads folder for `gg-*.txt`, newest first. A long run
that keeps nothing until the end is a long run you get to do twice.

#### The gate

`node scripts/check-the-check.mjs` — static, deterministic, 5 consecutive runs
is a sufficient statement of it. It asserts that every verb in the table has a
body and every body has a table row; that every recipe line is a declared verb;
that every `run` target exists; and — the one that matters — that **every knob
THE CHECK touches is declared in `gv_knobs.js`, is released back to `auto`, and
is READ BACK rather than merely written.** That last rule exists because
`queOpsPostLane` shipped four times as a feature nobody could switch on, and
its gate passed every run by asserting the default was `0` — the one property a
missing knob and a working knob share.

The gate caught a read-back missing from THE CHECK's own timebase arm on its
first run against it.

---

### 📋 THE CARRY — when the browser will not give you your files

> **⚠️ LIVE SECTION. Update it when `carryChunkChars`, the part header format,
> or the vault payload shape changes. `node scripts/check-carry.mjs` must pass.**

On an in-app WebView — Spck's preview, a browser inside a chat app, any "view in
app" wrapper — three things are true at once and none of them announce
themselves:

- `share` has no picker, so the share button does nothing visible
- `download` writes a file to a location the OS **will not disclose**, and a
  file search for it returns no results
- localStorage belongs to that WebView alone and **cannot be handed to Chrome**,
  to another app, or to the same app after a cache clear

Everything looks like it is working. Preferences save. Benchmarks accumulate.
History grows for weeks. And the day that storage is cleared — an app update, a
cache wipe, a reinstall — all of it is gone, with no file anywhere to restore
from. **The engine says this once, on the first boot in a trapped shell.**

#### The clipboard is the port

It works. Its one constraint is that the **paste target** truncates — silently,
keeping the head, dropping the tail, producing text that is well-formed and
simply stops. So the fix is not a bigger copy. It is a copy that knows it is
partial:

```
COPY 1/5  →  tap  →  clipboard holds part 1  →  button becomes COPY 2/5
```

| command | what it carries |
|---|---|
| `carry` | the last report or run |
| `carry all` | the whole transcript |
| `carry brief` | the compact digest |
| `carry vault` | **every key in localStorage** — prefs, history, benchmarks, layouts, bindings, fonts, columns |
| `carry paste` | the landing panel, on the browser you are moving **to** |
| `carry max <n>` | the ceiling (knob `carryChunkChars`, default 8000) |

Each part carries its own header:

```
##GG-CARRY 2/5 v1 id=A7F3 c=3c9a1b2e n=5 t=9f01aa##
```

`id` so two carries cannot be spliced together · `c` catches a truncated paste ·
`t` catches a missing part · `n` stated in **every** part, so part 3 alone
proves that parts 1, 2, 4 and 5 exist. Paste them in any order, with anything
between them; the landing panel names what is missing rather than joining what
is there.

**The button advances only if the copy actually succeeded.** A panel that
advanced on tap would let you walk 1/5 → 5/5 against a blocked clipboard and
finish believing the work was out. On a device where this is the only channel, a
confident lie is worse than a blunt failure.

#### Moving to Chrome

`carry vault` on the trapped browser, `carry paste` in Chrome, tap CHECK, tap
RESTORE, reload. The vault is the **whole store**, not a curated list — a
curated list is always one commit behind the code and quietly drops whatever was
added last. A partial payload is refused outright: half a vault written over a
whole one is worse than no migration at all.

Gate: `node scripts/check-carry.mjs` — **224 claims, all by round trip.** Every
case cuts real text, rejoins it, and demands byte-equality. A test that only
checked "five parts came out" would pass on every bug worth catching, because a
chunker that drops a line still produces parts that copy and paste cleanly.

---

#### One link instead of five taps — `carry post`

When there IS a network, the clipboard ladder collapses to a single line.

```
carry post            → gzip, upload, one URL, expires in 1h
carry post secret     → same, but SEALED — the host cannot read it
carry post vault      → the whole store
carry post host catbox→ switch host (declared knob, not a constant)
```

**Measured on vault- and transcript-shaped data:** a 790 kB transcript gzips to
**62 kB**, about **12.6×**; base64 for safe transport brings it to ~84 kB on
the wire. `CompressionStream('gzip')` is native — no Wasm, no worker, no
library. If the shell lacks it the payload is sent raw and **says so**.

#### Why the expiry is not the protection

The shortest window any comparable free host offers is **one hour**. Nothing
offers seconds, and a short timer would be the wrong lever twice over: a
30-second window is a race a human loses while switching apps, and while it is
open the host holds readable plaintext anyway.

So `carry post secret` seals with AES-GCM and puts the key in the **URL
fragment**:

```
https://litter.../abc123.ggx#k=BASE64KEY
                            ^ never sent to any server, by spec
```

A fragment is stripped by the browser before the request leaves. **The host
receives ciphertext and stores ciphertext.** One hour of unreadable bytes beats
thirty seconds of readable ones, and it is long enough to actually finish the
errand. Lose the fragment and the payload is lost with it — that is the same
property viewed from the other side.

Gate: `node scripts/check-post.mjs` — **27 claims**, all round trip. gzip is
byte-equal at every size; seal→unseal→gunzip reproduces the source; a wrong key
**throws** rather than returning plausible garbage; two seals of identical input
differ, so the IV is never reused.

**What the gate does NOT cover, stated rather than implied: the upload itself.**
No live host has ever been called from this code. First real run is the test.
If it fails, the clipboard is still there and still works.

---

#### Carrying a profile to another machine

`carry post vault` produces one link. Landing it asks a question first, because
the answer changes what gets written:

| | **SAME DEVICE** | **OTHER DEVICE** |
|---|---|---|
| CARRY — layouts, bindings, fonts, memos | restored | restored |
| MERGE — history, benchmarks, the corpus | restored | **never overwritten** |
| LOCAL — frame size, session clock, dismissed warnings | restored | dropped |
| device-tuned knobs inside prefs | kept | **stripped** |

**Good news from the audit:** GUI layouts are stored as grid cells, not pixels,
and the console frame stores viewport fractions with clamping on read. Neither
was built for portability — both survive it because *describe the arrangement,
not the pixels* is the same rule that makes the renderer work across LOD tiers.

**The real risk is capability, not resolution.** A POCO's tuned `renderScale`
landing on a desktop wastes the desktop, silently — everything works,
everything is just soft. And benchmark history *overwritten* rather than merged
destroys the corpus, which is the one thing here that cannot be regenerated.
Hence three classes rather than two.

---

### 🫀 THE SESSION CLOCK — an hour is enough

Sixty continuous minutes and a card appears: stand up, roll the shoulders back,
water, a walk, look at something far away. Dismiss it and it is quiet for
twenty minutes. Turn it off permanently with one tap — a health prompt that
cannot be refused stops being a kindness.

**A break is a gap of fifteen minutes, not a page reload.** This app is reloaded
dozens of times an hour; a clock that reset with the page would never once reach
the hour it exists to catch, while looking like it worked. So it is persisted,
and reload, tab switch, screen off and a five-minute pause are all the same
sitting.

It ships for everyone, not behind a debug gate. The equity argument that runs
through this engine — a cheap phone deserves the same simulation as an expensive
one — has a quieter half: whoever is holding the cheap phone is a body, and
bodies have limits that budgets do not.

---

### ⚡ THE ENERGY MISSION — why a rendering engine is a pollution instrument

> **⚠ LIVE SECTION.** Every claim below is a HYPOTHESIS until `power` weighs it.
> Update this the moment the first drain comparison exists.

The 15Hz thesis has always been a **power** argument wearing a frame-rate
costume. A render pulse holding a steady 15Hz with tweened motion between beats
looks close to 60Hz and costs roughly a quarter of the blits — not a quarter of
the frame time, a quarter of the **swap, composite and present** work, which is
where a GPU actually spends watts.

**Three things must be true for that to hold, and none of them are yet measured:**

- the GPU must go genuinely **idle** between beats, not spin on a fence
- tweened positions must land near pixel boundaries, or the saving is paid back
  in resampling
- the compositor must not re-present unchanged buffers

`power` (1.023) now reads %/hour on a real device. **The first honest experiment
is one run: same scene, same duration, 60Hz versus pulsed 15Hz, and the
difference in battery drain.** If the drain comes back identical, the thesis is
decoration and this section will say so in those words.

**Where it goes if the number holds.** The pulse, the mask and the tween layer
extracted as a small standalone library — lossless-feeling frame skipping for
*anything* that paints, not just games. A feed, a dashboard, a call UI: all
painting sixty times a second to show motion that a well-tweened fifteen would
carry. And a device audit that tells you plainly whether your renderScale is
wasting fill, whether your compositor is re-presenting, whether your machine is
burning battery pretending it can hold 60.

**Why the floor matters more than the peak.** The ~32ms load-independent floor
found in GG439 is not only a frame-rate problem. **A peak cost is occasional. A
floor is paid every frame, forever, on every device** — which makes it the watt
problem too, and the one worth solving. A device that idles properly runs on a
smaller solar panel.

---

### ⚛️ THE ATOMIC ZOOM — one sign flip away

```
gravity   F = G·m₁m₂ / r²     always attractive
coulomb   F = k·q₁q₂ / r²     attractive OR repulsive
```

**Identical form. Different constant. One sign.**

The Gravity Grid already solves inverse-square fields on a $100 phone at 3.06
microseconds per particle, with mean field error down to 0.5%. Swap `G` for `k`,
let charge be signed, and the same solver runs electrostatics. Zoom far enough
and the sun becomes a nucleus, the planets become electrons, **and neither the
renderer nor the solver changes.**

**It will be declared APPROXIMATED, loudly, on screen.** Real electrons are
probability clouds, not little planets; a beautiful spinning atom teaches a
picture physics abandoned a century ago. This is a rendering school — a school
that teaches the Bohr model without saying it is the Bohr model is a
screensaver. Handled honestly it becomes better than honest: *here is the
picture you were taught, here is why it is wrong, and here is the same equation
governing the planets you were just looking at.*

The hard part is not the physics. It is spanning ~20 orders of magnitude on
`float64`, which holds 15 significant digits — so it needs scale-relative
origins before it needs anything else.

---

### 🌍 THE NUMBER THAT JUSTIFIES ALL OF THIS

Everyone argues about data centres. **The larger share is in your hand.**

- ICT used roughly **4–6% of global electricity** in 2020, and about **1.4% of
  global greenhouse-gas emissions**.
- **User devices consume more energy than networks and data centres combined**,
  and account for the majority of the sector's emissions (~57%).
- **Embodied emissions are ~36% of the total** — more than a third of the
  carbon is spent before the device is ever switched on.

Two conclusions fall straight out of that, and both are things this engine
already does.

**FIRST: the frame is the unit.** A device's screen and GPU are where a phone
spends its waking watts, and painting is most of what they do. A render pulse
that holds a steady 15Hz with tweened motion between beats costs roughly a
quarter of the swap-composite-present work of 60Hz. **A peak cost is
occasional. A floor is paid every frame, forever, on every device on Earth.**

**SECOND: the equity premise was always a carbon premise.** If a third of the
footprint is manufacturing, then *making a cheap old phone keep up* is not
charity — it is the single most effective thing software can do about the
embodied third. Every device this engine keeps useful for another two years is
a device nobody had to build.

That is why the POCO C71 is the authoritative voter here and not a footnote.

---

### 🧪 AND THE HONEST PART, BECAUSE THIS PROJECT DOES NOT SKIP IT

**None of the power claims above have been weighed on hardware yet.**

The 15Hz thesis is a hypothesis with a mechanism, not a measurement. `power`
(1.023) reads %/hour on a real device and has never once been run beside a
60Hz control. **Until that experiment exists, the correct description of this
section is "a plausible argument", and anything stronger would be exactly the
failure mode this repository has documented four separate times.**

The experiment is one run. It is the next thing.

> **You don't know it until you understand it AND fact it.** Once it is facted,
> and every experiment gives the same result, a fact is a fact. That applies to
> a rendering engine the same way it applies to physics — and holding the line
> on that, out loud, in public, in the readme, is the actual education this
> project offers. The engine is the excuse.

Fake physics for a game and real physics for a claim are different jobs. **The
need for speed is not the need for accuracy.** Knowing which one you are doing,
and saying so on screen, is the whole of the fidelity register.

---

## 📐 HOW THIS REPOSITORY IS SHAPED

*Rewritten 2026-08-07. The old rule surface was 111 kB across eight files and
was archived, not deleted.*

### One boot file

`CLAUDE.md` — **3.3 kB, 789 tokens, the only thing read every session.** Eight
rules: think first, simplicity, surgical changes, plan-then-verify, measure or
say UNKNOWN, idle is the default, todos are questions, nothing changes itself.

`scripts/check-boot-tokens.mjs` counts real tokens and **fails above 1,200**.
Otherwise "keep the token count low" is a wish rather than a rule.

Long forms live in `docs/rules/` — seven files, 9 kB, **read on demand, never
at boot**: measurement, energy, archive, wasm, delivery, profiles.

### The comments live beside the code, not inside it

**42.8% of this repository's JavaScript was comment.** 1.19 MB. Roughly 291,000
tokens, read every time anyone loaded the project, almost none of it needed
while WRITING code — it is needed while UNDERSTANDING code, which is a
different moment and deserves a different file.

So every `x.js` has a sibling `x.md`. The prose sits there under `##` sections
named after whatever owned it. The code keeps one pointer line per section:

```js
// → rp_red.md#file
const MIN_KEYS  = 1;         // → rp_red.md#min-keys

// → rp_red.md#restoreall
function _restoreAll() {
```

```
js/   2,791,452 B  →  1,634,523 B     −41.6%
408 sibling .md files, opened only when someone wants the why
```

`@role` lines stay in the code — the brain layer reads them, and a wiki needs
a spine. **As of 1.006 every one of the 418 modules carries one**, derived
from that module's own `.md` sibling and never from a skim of its code. The
form matters: `gen-brain.mjs` reads `// @role:` in the first eight lines, so
a role written as ` * @role:` inside a JSDoc is invisible to the reader it
was written for — four files sat that way until the sweep found them. See
`ru_03_archive.md`.

**Done with acorn, not a regex.** `//` appears inside every https:// URL, every
regex literal and plenty of strings, and a regex stripper produces code that
parses fine and behaves differently. A pre-write parse check refused six files
where a pointer would have commented out the rest of a line; they failed
safely, before anything was written.

### Nothing changes itself

The Origin Law separates the doors: `set()` is a human finger, `setMachine()`
is automation. **The MAN tick in the AI console decides whether anything
automatic may SURVIVE a run.**

Not the write — the survival. All 22 callers of `setMachine` are measurement:
the benchmark ladder, `curve`, `ab`, `ops`. Locking the write would have made
every A/B silently measure the same setting twice and report a clean flat
result. Green, wrong, invisible. So a measurement borrows a knob and gives it
back, and the lock stands on the one door that makes a value permanent.

Locked by default on every new device. **Your own hand is never gated.**

---

## 🗂️ Repo shape

Full-name folders, two-char file prefixes (`co_` core, `ph_` physics, `re_`
rendering, `de_` debug, `pa_` panels, `ma_` maps…). Maps live in `maps/static/`
and `maps/dynamic/`. `boot/` holds the Paster, `paint/` the painter.
**Nothing is ever deleted** — retired modules move to `archive/`, which travels
complete inside every zip.

**Big modules are folders now (GG437–GG438).** Twenty-five files that had grown
past what a phone editor can open were split. The original file keeps its path
and its export and becomes a **barrel**: it imports the parts and defines them
onto one object, so the runtime shape is unchanged — one object, one `this` —
and not one import site anywhere needed an edit. A barrel throws at boot if two
parts ever claim the same key.

**Descriptors are copied, never read.** GG437 barrels used
`Object.assign({}, ...PARTS)`, which *invokes* a getter and copies the result —
freezing accessors into stale data, dropping setters entirely, and in one case
throwing at boot. Every barrel now uses `Object.getOwnPropertyDescriptors`,
which does not invoke anything.

### The physics number, measured GG439

    physics.tick.gravity  =  3.06 us  x  particles      LINEAR, exponent 1.0028

Two loads on a POCO C71, minutes apart, 0.13% apart per particle. There is no
quadratic term and no wall: the spatial grid does its job and what remains is
a constant. Full data in `docs/wiki/wi_gravity-curve-2026-08-03.md`.

The figure carries a warning with it. The same seven-load sweep, indexed by
BODY instead of by particle, shows a convincing knee that does not exist —
`spawn N` draws random sizes, and 15.8% of population drift reads as an
algorithmic wall. **Index a physics curve by the variable you measured, not by
the one in the command.**

---

**248 modules → 373.** `node scripts/split-ledger.mjs` derives the status from
the tree and exits 0 when nothing over 400 lines remains that a *move* can fix.
Five files are fenced with written reasons — each is a single function or a
single loop, and needs a rewrite rather than a split.

    node scripts/propose-plan.mjs <file>       # a file's segment table, not the file
    node scripts/split-file.mjs <plan.json>    # 7 gates before it will write
    node scripts/split-ledger.mjs              # where the work stands

Plans live in `scripts/plans/`, are sealed with a source hash, and are one-shot.
Every split was checked against its pre-split original in
`archive/2026/2026-08-02_presplit/` by a per-file surface test that compares
member count, ORDER, getter-vs-setter-vs-method kind, enumerability and every
body — then exercises live behaviour.

**Amended GG439, because the claim above was not reproducible as written.** The
seventeen `check-*-surface.mjs` scripts read their "before" side from `/tmp/`,
which does not survive a session, so they crash rather than run. Repointed at
the archive by hand they all still pass — but they compare against a baseline
frozen on 2026-08-02, so they fail on the first *intentional* edit to a split
file. They are one-shot instruments, not standing gates, and the repair is
tracked in `docs/todo/to_todo.md` W.AUDIT.1.

The gates that do stand, and that found the real faults:

    node scripts/check-free-names-ast.mjs      # free variables, real scope chain
    node scripts/check-free-names.mjs          # siblings and unique exports
    node scripts/check-dropped-imports.mjs     # against pre-split originals
    node scripts/check-boot-graph.mjs          # six entry graphs must evaluate
    node scripts/check-anchors.mjs             # run after ANY file move

`check-free-names-ast.mjs` (GG439, needs `npm install acorn`) parses every module
and walks the real scope chain. **A name used without a binding is valid syntax:
it survives a parse, an import graph and a full surface comparison, and throws
the first time that line runs.** That class has produced twenty-two faults across
three sessions, including one that killed every console recipe.

A few files needed a different cut: `main.js` and `co_que-ops.js` export module
functions over shared mutable scope rather than object members, and `mn_boot.js`
was one 515-line function cut into phases at depth-zero blank lines. An ES module
binding is read-only across files, so wherever a `let` is rebound it lives in the
same file as every one of its writers — that rule, not the section comments,
chose the grouping in `ma_aims.js`, `in_input.js` and `de_stats-lab.js`.


- `AiTokenSetup/tokenRouter.txt` — the boot manifest. **Read first, always.**
- `AiTokenSetup/TokenSpendingRules.md` — the ten-level prose ladder.
- `docs/newRules/` — the standing laws, ordered by the moment each one fires.
- `docs/summaries/su_index.md` — every session in five lines; the newest file
  in `docs/summaries/` is the live handoff.
- `brain/` — the index layer. Read `bx_map.list`, then `bx_files.list`, then ONE
  shard. A grounded question costs ~4,000 tokens instead of searching 656,028.
- `docs/code/cd_map.md` — the prose map of where systems live.
- `docs/todo/` — **one todo, one file.** State is in the filename:
  `to_x_DATE.md` is open, `to_x_DATE.done.md` is closed. Closing is a rename.
  Read `docs/todo/to_tree.txt` — filenames only, 5,688 tokens for the whole
  backlog. `to_index.md` and `to_done.md` are generated; never hand-edit them.
- `docs/thoughts/` — the deep bets (CPU shading, texture-stage maps).
- `archive/ax_ledger.list` — every session: date, id, file counts, drift, link.
  Append-only. A year of daily sessions costs under 4,000 tokens to read.
- `docs/wiki/wi_git-on-the-poco.md` — the fastest phone commit/push/branch/zip loop.
- `archive/` — everything superseded, kept forever, inside every zip.
- `scripts/gen-brain.mjs` — bakes `brain/`. Run it daily, and **last at close,
  after every other file is written** — the 1.003 brain was baked before that
  release's headline file existed and shipped without it.
- `scripts/gen-cm.mjs` — moves comments to `brain/cm/`. Reversible: `--inject`
  restores them, and `--strip` refuses to run unless the round-trip hash passes.
- `scripts/gen-todo-split.mjs` — explodes a multi-item todo into one file each.
- `scripts/gen-stamp.mjs` — writes measured `//~` timings above the anchored symbol.
  **Load-bearing:** a reading carries the body count it was taken at, the store is
  `brain/ms/L<load>/`, and a merge replaces only the lines bearing its own load —
  so the three battery legs stack into a scaling curve instead of overwriting
  each other. A duration without its load is a rumour, not a measurement.
- `scripts/check-anchors.mjs` — verifies every `MsProbe.ANCHOR` row still names a
  real symbol, and refreshes the `// :NNN` line comments with `--write`.
  **Run it after any file move.** The map is hand-maintained and nothing else
  checks it; it exits non-zero on a break, so it can gate a commit.
- `scripts/fix-todo-seams.mjs` — puts a split todo's title back where the sentence
  ends. The splitter used to cut at the editor's line wrap.
- `scripts/gen-ledger.mjs` — appends one line per session to `archive/ax_ledger.list`.
- `scripts/find-orphans.mjs` — reports unreferenced files. **Moves nothing.**
- `tools/map.mjs` — the import-graph map + `--verify` gate.
- `tools/move.mjs` — the atomic refactor mover.

---

<div align="center">

**A universe you can break, tune, and understand — on the cheapest phone in the shop.**

*Fun first. Education always. Explosions eternal.*

</div>

**Running the tooling.** `npm install` once — `scripts/propose-plan.mjs` uses
`gpt-tokenizer` for real BPE counts and falls back to a divisor, clearly
labelled, if it is missing. Nothing in `js/` depends on any package; the
platform itself remains zero-dependency vanilla ES modules.
