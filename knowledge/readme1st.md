# readme1st — OPEN THIS BEFORE ANYTHING

<!--gen:stamp-->
`#READ1ST 2026-09-15  #name SYANIN  #version 1.013  #ordinal 41013  #era 4  #stage alpha`
`#COUNTS  open 6  edits 5  ledger 8  #seal f489b7221ccf`
`#READ    1 readme1st.md  2 brain/bx_router.md  3 whatever the router names`
`#SOURCE  stamp js/core/co_version.js  open todo_claude.md  ledger brain/bx_files.list`
`#WRITER  scripts/gen-readme1st.mjs  #GATE scripts/check-readme1st.mjs  #ORDER before gen-brain.mjs`
<!--/gen:stamp-->

**Machine regions are between `<!--gen:*-->` sentinels and are WRITTEN, not typed.**
`scripts/gen-readme1st.mjs` owns them. `scripts/check-readme1st.mjs` proves them.
Prose outside the sentinels is hand-owned. Editing inside a sentinel breaks a
seal and the generator refuses to run.

---

## THE ORDER

1. **This file.**
2. `brain/bx_router.md` — routing, eras, what to load for a kind of question.
3. Whatever the router names. **Nothing else.**

If a TODO stands in OPEN below, it is first. Read its pointers into `-work` and
`-docs`; the pointers are brain prefixes, so the index does the finding. **Read
only what a pointer names.** Do not open the tree to confirm what a pointer
already said.

**Be constant to the TODO's own arrangement and style.** If the open item has a
shape — numbered, staged, tabled — keep that shape. Do not restyle live work.
If it has no shape, take the fastest one that reaches a *complete* TODO by
steps, and finish inside it.

---

## WHY

The knowledge zip is large and grows. The chat must not.

Everything below points backwards at what was last touched, so the current
assignment stays stark and does not strafe left or right. A session reads this,
knows what is open in one screen, does the open thing, and ends. **Quick to end,
not long to continue.**

And it is generated, because the two files this one replaces in the reading
order were hand-stamped and both went stale in silence: `bx_router.md` read
1.002 inside a 1.004 artifact, `readme_claude.md` read a name from two eras
back. A boot file that is quietly wrong is worse than no boot file — the session
proceeds confidently from a wrong map and never learns it.

---

## OPEN — do this now

*Mirrored from `todo_claude.md`, which is the only producer (ru_08). Its
arrangement is preserved exactly. Do not edit this list here — edit the todo.*

<!--gen:open-->
1. **`hello knobs` on the POCO.** Master desk, touch probe, Legend page, split transcript all shipped unseen on glass. `MASTER_TRAVEL = 400` and the 50/50 pane are guesses.
2. **`grow idle` output**, owed from 41008 — does the panel rate HOLD with physics off? A slow idle invalidates everything under it.
3. **`bytes` + `bytes map own`** — paste K1/T1 and the legend; the map makes every K1 this build emits readable off-device.
4. **`touch capture 8` then `touch probe`.** Use normally during capture, do not aim at anything, then ask whether the Maybe regions cluster.
5. **Rule on `PrefsStore.apply()`** dropping unknown keys — blocks the constants `--apply`.
6. **Carried:** the five faces (persist the id, not the index), and a battery + wake-lock probe.
<!--/gen:open-->

Device figures close these, not Node. Node proves the code loads; only the POCO
proves the cost.

---

## CARRY — the item already picked

*Set by the one `#CARRY` line in `todo_claude.md`. It holds until the item leaves
the list. A carried item is picked up and worked, never re-argued and never
re-read from the top.*

<!--gen:carry-->
**Item 1** · `hello knobs` on the POCO. Master desk, touch probe, Legend page, split transcript all shipped unseen on glass. `MASTER_TRAVEL = 400` and the 50/50 pane are guesses.

**UNVERIFIED — never confirmed.** Open the docs folder once, stamp the ordinal into the `#CARRY` line, then work.

| shard | load | folder |
|---|---|---|
| `re` | `brain/fn/bx_fn_re.list` | `js/rendering/` |

**Docs:** `docs/todo/AO-animops-presents/`

Load these shards and nothing else. The rest of the brain is not relevant to this
item and reading it only makes the item harder to find.
<!--/gen:carry-->

---

## LAST EDITS — newest first

*Derived from `js/` hashes against the previous artifact's `brain/bx_files.list`.
Append-only and sealed: a rewritten row stops the generator. Rows older than
twelve ordinals move to `archive/readme1st/` — archived, never deleted (ru_03).*

`kind` is what happened to the FILE: **NEW** · **EDIT** · **GONE**. It is not a
verdict on the work — Node cannot see a device, so no column here pretends to.
Work state lives in OPEN, above.

<!--gen:ledger-->
| date | ord | kind | pre | pointer | edit |
|---|---|---|---|---|---|
| 2026-09-15 | 41013 | EDIT | `co` | `js/core/co_version.js` | THE VERSION  |
| 2026-09-15 | 41013 | EDIT | `ma` | `js/materials/ma_base-material.js` | THE BASE MATERIAL DECLARATION  |
| 2026-09-15 | 41013 | EDIT | `ph` | `js/physics/ph_creation.js` | entity creation  |
| 2026-09-15 | 41013 | EDIT | `pt` | `js/physics/tick/pt_loose.js` | THE LOOSE MATTER TICK  |
| 2026-09-15 | 41013 | EDIT | `pt` | `js/physics/tick/pt_split.js` | THE AFTERMATH  |
| 2026-09-08 | 41012 | EDIT | `cf` | `js/config/cf_config-index.js` | CONFIGURATION LOADER AND FAILSAFE  |
| 2026-09-08 | 41012 | EDIT | `co` | `js/core/co_state.js` | the live world  |
| 2026-09-08 | 41012 | EDIT | `co` | `js/core/co_version.js` | THE VERSION  |
<!--/gen:ledger-->

---

## CLOSE

`gen-readme1st.mjs` runs **before** `gen-brain.mjs`, because `bx_files.list` is
the previous artifact's snapshot until gen-brain overwrites it. Run it after and
drift computes as zero — correctly, and falsely. The generator refuses rather
than print that.
