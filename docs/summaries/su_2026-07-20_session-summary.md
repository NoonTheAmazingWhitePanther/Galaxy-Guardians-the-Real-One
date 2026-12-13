# Session Summary — 2026-07-20
*(follows su_2026-07-19 — GUI Editor 4th face / PRIME 1&2 declared)*

## The headline
**THE LIBERATION.** The HTML GUI left the hardcoded buttons behind: the GUI
Editor became a complete arrangement system (sat ring, mode groups, knobs,
import/export, control bar), and **THE MATERIALIZER** now renders each mode's
page as live HTML widgets — the base buttons survive only as a hidden safety
reserve. Alongside it, PRIME 2 opened: **THE FIELD LEDGER** measures every
map renter, and **THE IDLE LAW** killed the fields' unconditional full-grid
passes at zero planets (24fps → 39fps observed on the preview mid-session).

## 1 · The editor, completed (PRIME 1)
- **THE SAT RING** — long-press a placed widget, release without dragging:
  SunSpread-placed satellites (the debug satellites' own clock law). 🗑 remove
  (fade-out first), ↔ split a grown pack into children, ⚡ tap act, 🔁 long act,
  🔒 on the last permanent door.
- **MODE GROUPS + THE THREE KINDS RULE** (`in_droplist.js`) — trigger /
  mode-group / knob. DEBUG (4 faces), SELECTION (3 shapes), IN AIMS
  (3 profiles) are `kind:'modes'` packs: 1×1 = normal toggle; grown = one pad
  per mode, radio. Every mode auto-registers as a separable child button.
- **THE KNOB LIST** (`ma_knob-list.js`) — THE HARVEST LAW: the KNOBS tab
  lazily harvests every `buttons` row (full governor spec) from the panel
  JSONs; a placed knob is a − | name+value | + widget turned by the panels'
  own Governor class. Tap center = AUTO⇄MANUAL; long −/+ autorepeats.
- **THE EXACT FRAME + FIT LAW** — grid origin one cell down + one left of the
  CSS frame, rows computed from the real top/bottom bar rects with --safe
  padding; saved layouts migrate across column-count changes (`:cols`).
- **THE CONTROL BAR** — ◀ CANCEL APPROVE DEFAULT [LIVE/BASE] ▶ above the
  bottom bar, with Noon's export line verbatim and 🥷 export / 📥 import
  (layouts travel as JSON and land on the importing device's tracks).
- **THE STAY LAW** (droplist survives the long-press release), **THE FADE
  LAW** (one CSS tween `.gg-tween/.gg-hidden` for every appear/remove — and
  `gg-pulse` keyframes, referenced everywhere, turned out to be undefined
  and finally exist), **THE EXIT GLOW** (debug widgets pulse in the editor),
  the title-under-cells fix, **THE DEFAULT SETS** (every page starts full).

## 2 · The Materializer + the boot (THE LIBERATION)
- `ma_gui-materializer.js` — mode → page from GuiModeMap truth (AIMS
  elevates NORMAL only); lean widget twins on the editor's exact frame (one
  geometry, two consumers); 300ms pulse; state colors + knob values live.
- **THE FAILSAFE LAW** — base buttons never deleted, only faded; any render
  error revives them. Hardened after a real trip: full `err.stack` logging,
  3-strike policy, per-widget shielding (one bad widget is named + skipped).
- **THE ONE WAY** — LIVE is unconditional at boot; the persisted switch was
  a trap (one BASE tap poisoned every later boot) and was buried.
- **THE LOADING VEIL + CLEAN BOOT** — static HTML veil at first paint,
  `body.gg-booting` keeps every GUI element invisible until loading truly
  ends; veil fades out as everything decided-to-be-on-screen fades in.
  10s inline failsafe: never a locked black screen.

## 3 · The gesture laws
- **THE TWO-GESTURE LAW** (mandatory, engine-wide): TAP = the act,
  LONG = the mode switcher — working even with the pack OFF via
  `dialed()/dial()` beside `enter()`. **THE FACE LAW**: a 1×1 pack wears its
  dialed mode's glyph. LONG on a grown pack's pad dials THAT pad.
- **THE LONG PRESS CONSTANT** — `LONG_PRESS_MS` exported from
  `bu_button-registry.js`; eight scattered numbers (350–600) became one.
  Set to 250, proved messy on device, settled at **400**.
- **THE FIXED DEBUG** — the debug pack sits at ONE position across every
  page, always (`:debugpos`), enforced on every layout read; moving it
  anywhere moves it everywhere; overlapped widgets bump, never delete.

## 4 · PRIME 2 opened — fields
- **THE FIELD LEDGER** (`ma_map-rule.js`) — per-renter dims/KB/res and
  measured ms split decay vs smooth; `_MapRule.ledgerText()` prints the
  table (reading resets windows); FIELDS panel shows sleeping renters,
  field ms/tick, anchor moves (anchorWatch VOIDS + REALLOCATES every grid
  per sun move — churn there is a wall of its own, now counted).
- **THE IDLE LAW** — decay/smoothing were unconditional cols×rows passes
  every tick; an empty renter (no deposits, no pulse energy) now does
  NOTHING; pulse energy is scanned down (≤1/60 ticks) before sleep.

## 5 · Bugs found & killed
- DEBUG's mode-group conversion had silently no-opped (em-dash edit
  mismatch) — caught by grep, not by syntax checking.
- Version drift: device ran an old `in_droplist.js` → `dialedMode is not a
  function` → failsafe trip; per-widget shields now degrade instead of die.
- **The console no-op**: off-state dialing poked router flags raw; every
  `set*Mode()` early-returns on a matching flag, so the real entry became a
  NO-OP. Dial wishes now live in `_dbgPending`; router flags never desync.

## Open at close
- POCO walk of every mode LIVE (twins fire, sat ring, knobs, faces).
- Read the FIELD LEDGER at 0 planets — acquit or convict the fields, then
  ladder resolutions per the measured table (PRIME 2 continues).
- Liberation step two: the top/bottom bars themselves become pages.
