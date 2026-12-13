# One render scape to 256 render scapes a second
*1.014 → 1.015 · ordinal 21015 · 2026-08-12*

Megatexturing's attitude, brought to time instead of space. Megatexture never
asked how much texture the card could hold; it asked what the eye could be
shown to need, and paged the rest. The piano now asks the same question of a
second: **one render scape, or two hundred and fifty-six.** Not a frame rate —
a *scape*, the whole screen's worth of change, however finely it is cut and
whenever the cut is paid for. For General HTML 6, all of them.

---

## What moved

**The subdivision ladder went from six rungs to twenty-four.**

`SUB_DIVS` was `[1, 2, 3, 4, 6, 8]`. It is now `[1, 2, 3, 4, 5, 6, 8, 9, 10,
12, 15, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160, 192, 256]`.

**The cap was never the model.** That is the whole finding. Nothing in
`RenderPulse`, nothing in `rebuildTemporal`, nothing in the pattern array
stopped at 8. `PS.pattern` is a `Uint8Array(slots × div)` and 60 × 256 is
15KB, which is nothing. What stopped at 8 was `simGeom`, which divided the
strip width by the chip count — a seventh division meant thinner chips and
nothing else. **A layout limit wearing a model's clothes**, and it was read as
a statement about what the engine could do for three artifacts.

The fix is the one the header already knew. `knobBlockH` made the header's
height derived when twenty-two rates could not sit on one line; the chip strip
now does the same:

| was | is |
|---|---|
| `simGeom` — width ÷ count, one row | `simGrid(contentW, count)` — wraps at `SUB_MIN_W` |
| `FILL_ROW_Y = 48` | `fillRowY(contentW, count)` |
| `BOARD_HEAD_H = 72` | `boardHeadH(contentW, count)` |
| row arithmetic in two files | `simCell(g, i)` — one source, painter and pointer |

**At one row the arithmetic reproduces the old constants exactly**: 26 + 20 +
2 = 48, and 48 + 20 + 4 = 72. A piano wide enough to fit the strip on a line
is byte-for-byte where it was. At 900px that is still one row of 26 chips; at
520px two; at 340px three; at 230px six, and the head grows 72 → 192 with it.

`simCell` exists for the same reason `subCells` does. The row arithmetic was
about to be written twice — once in `fp_board` to draw and once in `fp_rects`
to hit-test — which is the exact fault `fp_rects` was created to prevent.

## The boot film

The loading veil now runs a muted looping `<video>` behind its two words.

**It is a video and not a sprite strip on purpose.** The veil exists precisely
while the Paster owns the main thread. A canvas animation would compete for
the one resource the thing it is covering is short of; a video is decoded by
the media pipeline. The source was re-encoded to drop its AAC track — 1.98MB →
699KB, baseline profile, faststart — because a muted loop has nothing to say.

No teardown was needed: `gm_tick` already calls `v.remove()` on the veil, and
the video is a child.

## The generated file that was edited by hand

**The CSS went into `styles.css` first, and `styles.css` has been generated
since 1.013.** `check-css-identity` caught it at close — 8 PASS / 1 FAIL, "not
stale." The rule was moved to `css/buttons/13_button-feedback.css`,
`gen-css.mjs` rebuilt, `css/_baseline.sha256` bumped, 9 PASS / 0 FAIL.

Worth naming rather than quietly correcting. The scaffold gate shipped one
artifact ago and did exactly what it was built to do on the first session that
tested it. **A gate earns its keep the first time it disagrees with you.**

## Files

| file | change |
|---|---|
| `js/debug/fps-piano/fp_const.js` | `SUB_DIVS` 6 → 24 rungs; `simGrid`, `simBlockH`, `fillRowY`, `boardHeadH`, `simCount`, `SUB_MIN_W`, `SIM_ROW_GAP` |
| `js/debug/fps-piano/fp_rects.js` | `simGeom` returns a grid; new `simCell`; derived head |
| `js/debug/fps-piano/fp_board.js` | chips drawn through `simCell`; derived head |
| `js/debug/fps-piano/fp_layout.js` | `boardH` reads the derived head |
| `css/buttons/13_button-feedback.css` | `#gg-veil-film`, `#gg-veil-scrim`, corner z-index |
| `styles.css` | regenerated — 24 parts, 35,974 bytes |
| `css/_baseline.sha256` | bumped, intended |
| `index.html` | `<video>` + scrim in the veil; one line of autoplay insurance |
| `assets/veil/ve_boot-loop.mp4` | new — 699KB, no audio |

## Gates

`check-free-names-ast` 455/0/0 · `check-boot-graph` 6/6 · `check-bake` 19 PASS
/ 0 FAIL · `check-anchors` 70/70, broken 0 — **three consecutive clean runs.**
`check-css-identity` 9 PASS / 0 FAIL after the baseline bump.

## What is NOT measured

**The POCO has not voted on any of this.** Every statement below is arithmetic
or Node.

- **The top of the ladder is a wall, and it is stated rather than discovered.**
  The board draws and hit-tests one rect per sub-slot per key. ×256 across 60
  keys asks for **15,360 `fillRect` calls a frame**, plus the same count of
  rect objects rebuilt on every layout invalidation. There is no guard.
- **`MIN_CELL` is 16.** Past roughly ×64 the sub-slots inside a key box are
  sub-pixel. They are paid for and cannot be seen.
- **Boot film decode cost is UNKNOWN**, and 699KB competes for I/O with the
  module loading it is covering. Plausibly cheap. Not proven cheap.
- The film is 9:16 with `object-fit: cover`. **In landscape it crops the
  subject out.** A `contain` media query was written and reverted by ruling.

## Owed

1. **The dense-board guard.** Below ~2px per sub-slot, stop drawing them
   individually — one block per key with the count printed, one hit target.
   ~20 lines across `fp_rects` and `fp_board`. Held for ruling because it
   changes what a tap means.
2. The landscape crop — leave, letterbox, or a second 16:9 cut.
3. Everything in 1.014's owed list, untouched this session.
