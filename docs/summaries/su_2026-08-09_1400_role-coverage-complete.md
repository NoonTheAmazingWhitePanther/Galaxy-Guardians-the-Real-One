# SuperHorsePirate 1.006 — ROLE COVERAGE COMPLETE

*2026-08-09 · `#ROLE missing on 0 modules`*

---

## THE NUMBER

**262 → 0.** Every one of the 418 modules carries a `// @role:` line.

Twenty-two shards across three artifacts. Each role derived from that
module's own `.md` sibling, never from a skim of its code, because a role
written from a skim is worse than no role: a missing one still asks a
question.

```
co 19 · re 14 · de 47 · ui 12 · in 14 · ma 20 · ai 21 · ge 13 · dr 9 ·
ww 8 · fc 7 · cv 6 · cf 6 · mn 6 · qo 6 · cy 5 · gm 5 · ef 5 · id 5 ·
go 5 · the prose-backed tail 24 · the code-only five
```

**Verified by a different question than the tool asks.** `gen-brain.mjs`
reports 0; an independent walk over `js/` reports 418 modules and 0
missing; `bx_files.list` has 0 empty role columns. Three counts, three
mechanisms, one answer (Law P.6).

---

## WHAT THE SWEEP FOUND THAT THE SWEEP WAS NOT FOR

The work was clerical. The findings were not, and that is the argument for
a full pass over a sampled one.

### 1 · The 1.003 brain predated the 1.003 code

`ui_bake.js` — that release's headline — was absent from the shipped index
entirely. Regenerating on the untouched zip reported 5 changed, 2 new.

### 2 · `ma_aims.js` looks live and is not

The pixel-bitmap input engine it implements is no longer called from
anywhere in the live path; the profiles do that work. It is kept on purpose,
because `_aim.x/y` lives in the same object. Nothing said so where a reader
would meet it.

### 3 · Four `tp_` files already had a role, in a place nothing reads

Written by hand, accurate, well-phrased — and sitting inside a JSDoc block
as ` * @role:`. `gen-brain.mjs` reads `// @role:`. The role existed and the
reader it was written for could not see it.

**They were MOVED, not copied.** Zero ` * @role:` remain anywhere in `js/`.
A gate asserting mere presence would have called these four *missing* and
implied writing four new roles — which is exactly the second copy §43 warns
about. Absence and unreachability want opposite repairs.

### The shape, filed as a thought

`th_2026-08-09_the-record-nothing-reads.md` (T.14). **A record is not a
record until something reads it where it looks.** The inverse of stale
documentation and harder to catch: stale text is caught when someone reads
it and it contradicts the world; unreachable text is never read at all.
Unbuilt proposal: a REACHABILITY pass — grep the concept, compare against
what the reader resolves, treat the difference as misplacement rather than
absence. One grep and one subtraction.

---

## RULES THAT MOVED

Both grounded in failures above, neither invented.

**`ru_03_archive.md` — a new section, THE ROLE LINE.** The filename indexes
the directory; the role line indexes the file. It states the form (`//`, not
JSDoc), the source (the `.md` sibling, not the code), the one-home rule
(move a misplaced role, never copy it), and that N above 0 is now a
regression rather than a backlog.

**`ru_05_delivery.md` — a step 7.** Regenerate the brain LAST, after every
other file is written. It was in the sequence nowhere at all, which is
precisely how 1.003 shipped an index one generation behind its code.

---

## GATES AT 1.006

```
check-boot-graph       6/6 entry graphs evaluate               x3
check-free-names-ast   418 files · 0 free · 0 parse failures   x3
check-anchors          63 rows · 63 resolve · 0 BROKEN         x2
check-boot-tokens      789 / 1200 tok · 7 PASS · 0 FAIL        x1
check-red               48 PASS · 0 FAIL                       x1
check-lane-adapt        35 PASS · 0 FAIL                       x1
check-animops           28 PASS · 0 FAIL                       x1
check-auto-m1           20 PASS · 0 FAIL                       x1
check-carry            241 PASS · 0 FAIL                       x1
check-post              27 PASS · 0 FAIL                       x1
check-the-check        543 PASS · 0 FAIL                       x1
check-bake              13 PASS ·  5 FAIL                      x3   ← below
gen-brain              @role missing on 0                      x1
independent role walk  418 modules · 0 missing                 x1
ESM parse, 262 changed files across the sweep                  x1
```

One run is not a result. `check-auto-m1` reads green at x1 and is recorded
as a coin at x30 (G.1); the x30 sweeps were not repeated.

---

## STILL OWED — AND ONE IS NOW THREE ARTIFACTS OLD

**`check-bake` 13 PASS · 5 FAIL, third consecutive artifact.** The gate
asserts a bake the rewritten piano does not have — no `Bake.layer`, no
blit, no key mask in the signature — and the piano's own `.md` says the
one-pass design is deliberate. Either the piano lost its bake and should
get it back, or `check-bake` sections 7 and 8 retire. **A decision, not a
repair. Noon rules.**

**Two files past the 400 gate and named in no todo:**
`de_fps-piano.js` 804, and `id_down.js` 436 — the second surfaced by this
sweep, because it is a split *part* and the watch list only reads
originals.

**The split-watch figures remain stale.** `ph_tick.js` is 671, not the 976
S.1 quotes. `co_render-pulse.js` is 241 — under the limit. Verify S.2
before working it.

**NOTHING IN ERA 2 HAS TOUCHED HARDWARE. Eight artifacts.**

**No prime goal exists.** `to_todo.md` line 6 still says restate it.

**The todo has not been updated for three sessions**, on instruction. This
is the third; flagging it once more and then leaving it.

**Two indexes carry recorded gaps rather than back-writes:** five summaries
(2026-08-06/07) and twelve thoughts (T.13 → T.14) exist in their folders
and not in their indexes. Indexing a document from its own text is not the
act that wrote it.

---

## NEXT

The piano ruling. Then the device — probe the piano lane open vs closed,
`the-check` cold and unplugged, `carry post secret`. The role sweep is
finished and needs no successor; keeping N at 0 is `ru_03`'s job now.
