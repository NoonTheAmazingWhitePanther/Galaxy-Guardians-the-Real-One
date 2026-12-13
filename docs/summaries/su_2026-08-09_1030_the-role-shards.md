# SuperHorsePirate 1.004 — THE ROLE SHARDS

*2026-08-09 · the session that gave 106 modules a first line*

---

## WHAT WAS ASKED

"Let's fix `bx_map.list`." What was actually wrong turned out to be two
things, and only one of them was the file.

---

## 1 · THE BRAIN IN 1.003 PREDATED THE CODE IN 1.003

Regenerating on the untouched zip reported:

```
DRIFT since 2026-08-07: 5 changed, 2 new, 0 deleted
NEW  rp_checkup.js  ui_bake.js
```

`ui_bake.js` is the headline of 1.003 and it was **not in the shipped brain at
all**. The index was generated before the bake work landed. Modules 416 → 418,
symbols 2547 → 2605.

A brain that ships one generation behind its code is worse than no brain,
because it answers confidently. `gen-brain.mjs` belongs in the close sequence
after the last file is written, not before.

## 2 · THE `@role` GAP WAS STRUCTURAL, NOT NEGLECT

262 of 418 modules carried no `@role`. The distribution named the cause:

```
depth 2  (js/core/co_*, js/debug/de_*)   125 / 127 missing
depth 3                                   100 / 207
depth 4                                    36 /  70
depth 5                                     0 /  13
```

`split-file.mjs` writes `// @role:` onto every part it emits. So roles existed
exactly where the splitter had created them, and nowhere a human had written a
file by hand. The comment migration of 1.002 moved the prose to `x.md`
siblings and left the eight-line window `gen-brain.mjs` reads empty.

**The knowledge was never missing. It was in the wrong file for the moment it
is needed** — the same distinction 1.002 was built on, applied one level up.

---

## THE SHARD LOOP

Reading all 253 siblings at once is ~810 kB, roughly 200,000 tokens, and a
role written from a skim is worse than no role because a missing one still
asks a question. So the work was done one shard at a time, each with the same
four steps:

```
1. list the shard's modules missing @role  → verify: count matches gen-brain
2. read each sibling's _file block, write one line per module
3. node scripts/gen-brain.mjs              → verify: missing drops by exactly N
4. parse gate + boot graph + free names    → verify: nothing moved
```

| shard | modules | missing after |
|---|---:|---:|
| — | — | 262 |
| `co` js/core | 19 | 243 |
| `re` js/rendering | 14 | 229 |
| `de` js/debug | 47 | 182 |
| `ui` js/ui | 12 | 170 |
| `in` js/input | 14 | 156 |

**106 modules, one line each, no behaviour touched.** Every top-level
subsystem folder is now clear; everything remaining sits inside a split
folder. `de` was the shard worth spending on — largest in the map at 2,637
tokens and reading as 47 anonymous filenames.

Each role came from that module's own prose, not from a reading of its code.
That is why `co_gate` says the measurement namespace IS the control
namespace, `re_effects` says the folder is `effects-module/` and not
`effects/`, and `de_panel` says class expression and not `Object.assign`
because five accessors would freeze stale.

### WHAT REMAINS

156, all inside split folders: `ai` 21 · `ma` 20 · `ge` 13 · `dr` 9 ·
`ww` 8 · `fc` 7, then a tail of six and under. Nine modules repo-wide have no
`.md` sibling and will need roles written from the code instead.

**The count is self-recording** — `gen-brain.mjs` prints
`@role missing on N modules` on every run, so the next session reads its own
position off the artifact rather than off a note.

---

## 3 · A GATE THAT READS GREEN AND IS NOT

`ZIPSTAMP` at 1.003 records:

```
check-bake   18 PASS - 0 FAIL   x5   (new)
```

Run against the shipped 1.003 artifact, unmodified, straight out of the zip:

```
check-bake   13 PASS - 5 FAIL
```

The five failures are all one shape. `de_fps-piano.js` contains no
`Bake.layer` and no `drawImage`; its signature carries no key mask; the four
per-frame values are not drawn after a blit because there is no blit. The
piano's own `.md` says so plainly — *"does not use a second Piano canvas or a
`Bake.layer()` cache"*, *"zoom is intentionally removed"* — so **the piano was
rewritten after the bake and the gate was never retired with it.**

Nothing was fixed here, deliberately. Two readings exist and they call for
opposite work:

- the piano lost its bake in the rewrite and should get it back, or
- the bake was superseded by the one-pass design and `check-bake` sections 7
  and 8 should be retired.

That is a decision, not a repair. **Noon rules.**

The related fact is that the 1.003 stamp was written from a run that no longer
described the artifact it stamped. A gate result belongs to the bytes it was
run against.

---

## GATES AT 1.004

Every line below was run against this zip's own contents.

```
check-boot-tokens      789 / 1200 tok · 7 PASS · 0 FAIL       x1
check-boot-graph       6/6 entry graphs evaluate               x1
check-free-names-ast   418 files · 0 free · 0 parse failures   x6
check-anchors          63 rows · 63 resolve · 0 BROKEN         x1
check-red              48 PASS · 0 FAIL                        x1
check-lane-adapt       35 PASS · 0 FAIL                        x1
check-animops          28 PASS · 0 FAIL                        x1
check-auto-m1          20 PASS · 0 FAIL                        x1
check-carry           241 PASS · 0 FAIL                        x1
check-post             27 PASS · 0 FAIL                        x1
check-the-check       543 PASS · 0 FAIL                        x1
check-bake             13 PASS · 5 FAIL                        x1   ← see §3
ESM parse (106 changed files)                                  x1
```

**One run is not a result.** `check-auto-m1` is green here at x1 and is
recorded as a coin at x30 (G.1); this run says nothing about that. The x30
sweeps were not repeated this session.

---

## STILL TRUE

- **NOTHING IN ERA 2 HAS TOUCHED HARDWARE.** Six artifacts now.
- `de_fps-piano.js` is **804 lines** — the largest file in the repo, past the
  400 gate, and named in no todo section. It overtook `ph_tick.js` during the
  1.003 work.
- `ph_tick.js` is **671 lines**, not the 976 that S.1 and ZIPSTAMP both quote.
  `co_render-pulse.js` is **241**, not 420 — **S.2 may already be closed by the
  comment migration rather than by a split. Verify before working it.**
- `#ROLE missing on 156` — the shard loop is unfinished by design.
- The todo was not updated this session, on instruction. The shard position
  lives in the brain output; nothing else from this session is unrecorded.
- No prime goal exists. `to_todo.md` line 6 still says restate it.

## NEXT

The piano ruling (§3), then `ai` or `ma` for the next shard, then the device:
probe the piano lane open vs closed, `the-check` cold and unplugged,
`carry post secret`.
