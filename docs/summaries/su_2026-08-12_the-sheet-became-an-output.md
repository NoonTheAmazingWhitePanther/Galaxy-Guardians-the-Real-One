# The sheet became an output
written 2026-08-12 · 1.013 · category: doc|gui

## What happened
`styles.css` stopped being a source file. It is now built by
`scripts/gen-css.mjs` from 24 parts under `css/`, and it opens with a
`@gg-built` banner saying so. Four widget stylesheets that lived inside JS
template literals were extracted to `css/widgets/` and are written back into
those literals by `scripts/gen-css-inject.mjs` — authority moved to the file,
the runtime did not move at all.

`MemProbe` was built, wired and gated: the byte census, five sections, off by
default.

## The count that was wrong
The session opened with a claim that ten `.js` files held literal CSS. That
was a bad grep — it matched inline `style="..."` attributes inside HTML
template strings. The real number is **four**, and they are the four that
build a `<style>` element:

| stylesheet | owner | id |
|---|---|---|
| console view, 7,588 ch | `cv_util.js` `export const CSS` | `gg-console-css` |
| menubar, 328 ch | `mb_mount.js` | `gg-mb-css` |
| gui-mode keyframes, 530 ch | `gm_keyframes.js` `KEYFRAMES_CSS` | `gg-gui-mode-css` |
| memos, 774 ch | `de_memos.js` | none — `_styled` flag |

The wrong figure would have produced six empty files nobody could explain a
year from now. The correction cost one command.

## Why not 453 siblings
The `.md` sibling law works because every `.js` has intent worth writing down.
Style is not like that: of 453 modules, **71 touch style, class or DOM at all**
and 382 never will — this is a Canvas 2D engine. A 1:1 law would have written
382 empty stamped files for `gen-tree`, `gen-brain`, every grep and every zip
to carry forever. Stubs exist for the 71 and for the five declared-but-unfilled
folders; the rest get a generator if one is ever needed.

## The baseline, and why it is not the built file
`css/_baseline.sha256` holds `da6bb94b…`, the hash of the hand-written sheet
as it stood *before* the split. Every build is measured against that. Measuring
a build against the file the builder just wrote is the empty-dataset false PASS
wearing a hash — it cannot fail, so it proves nothing. The first build came
back byte-identical to the pristine file.

## The two copies, and what holds them
Between extraction and rewire the four widget sheets existed twice. That is a
second producer of one signature, which is the fault the star-atlas rebake
storm was made of. It was allowed to exist for exactly as long as a gate held
it: `check-css-extracted` re-lifts each literal and requires the pair to match,
and a lift pattern that stops matching is a FAIL rather than a skip.

`mb_mount.js` was the only dialect — four concatenated quoted fragments instead
of a template literal. Folding it in removed the second pattern rather than
teaching the gate to read both forever. Eight lines changed; the runtime string
is 328 chars before and after.

## Why inline and not fetch
The rewire could have had the four widgets `fetch()` their `.css`. That turns a
synchronous injection into an async one and can flash the console overlay
unstyled on a slow read. Inlining keeps runtime behaviour bit-for-bit and still
moves authority to the file. Precedent: `de_knob-info.js` is generated the same
way.

## MemProbe
Sections split by **how the number is obtained**, not by what the bytes are for
— that is what lets each figure carry its own confidence:

- GRAPHICS — reads `AtlasLedger.totalBytes`. Does not recount canvases. One
  producer, and it inherits the 8-of-26 floor.
- BUFFERS — `byteLength`, exact, via `declare()`.
- VAULT — localStorage at UTF-16, exact, walked live. **Nothing counted this
  before.** It is the section that grows while nobody looks.
- LISTS — `count × ITEM_BYTES[kind]`. Declared, labelled ESTIMATE everywhere.
- The remainder against `performance.memory.usedJSHeapSize` prints as
  UNACCOUNTED rather than being absorbed.

Canvas backing store is renderer memory, not JS heap, and is deliberately
excluded from that subtraction. Including it would shrink the unexplained
figure by exactly the amount we are most confident about — the wrong direction
to be wrong in.

## Gates
Three consecutive clean runs each.

```
check-css-identity      9 PASS / 0 FAIL
check-css-extracted    12 PASS / 0 FAIL
check-mem-probe        10 PASS / 0 FAIL
check-free-names-ast   453 files · 0 free names · 0 parse failures
check-boot-graph       6/6 entry graphs evaluate
check-bake             19 PASS / 0 FAIL
check-anchors          rows 70 · resolve 70 · BROKEN 0 · stale 0
```

Four negative tests were run rather than assumed:

- edited a part without rebuilding → 2 FAIL, named the hash and the staleness
- hand-edited `styles.css` → 1 FAIL, pointed at the line, printed the command
- drifted a `css/widgets` file → 1 FAIL, named the file
- renamed a lift target → 1 FAIL, reported the pattern no longer matching
- gave `estimate()` a 5% fudge → 1 FAIL

## What is still unmeasured
**No browser has loaded any of this.** Node proves the bytes survived, the
artifact is current, the pair agrees and the arithmetic holds. It proves
nothing about whether the page renders. `MemProbe` has never seen a canvas, a
typed array or a real vault — every figure it can produce in Node is zero.

The POCO has not voted on anything in this session.
