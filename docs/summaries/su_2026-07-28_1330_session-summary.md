# su_2026-07-28_1330 — GG433 · THE TOKEN SESSION

*Level 6 · the RAW copy of this file is this file; the five-line version lives in `su_index.md` entry 22.00.*

---

## S.1 · WHAT THIS SESSION WAS

It began as a todo review and a magnifier bug. It ended having replaced the entire documentation system.

Three artifacts shipped that did not exist at session start: a routed rules book, a two-tier documentation model, and fourteen Level 10 teaching documents.

**The measurable result: the cost of arriving oriented fell from ~28,250 tokens to ~12,200.**

The code shipped this session is small by comparison — one module cut, two written, five files edited.

That ratio is itself the finding. The expensive thing was never the code.

---

## S.2 · CODE THAT SHIPPED

**`ui_planet-inspector.js` cut from the live path.** It drew a magnifier at a hard screen centre, so it looked welded to the Sun, and it was the second box on screen during a selection.

It also read `DEBUG_STATE.dpr` to crop the **world** buffer — wrong on every resolution rung but 1.0. Quietly broken, not just badly placed. The file is preserved in `archive/2026/orphanage/`.

**`ui_selection-focus.js` written** — the blur mask. Three modes, two knobs, one offscreen serving both the blur alpha and the veil. Bracketed as `render.selectionFocus`.

**`en_noon-titan.js` written** — NOON, the Galactic Titan. Provoked, never spawned. Not in `state.bodies`, so zero gravity pairs. Damage is real kinetic energy in his rest frame.

**Five files edited:** `main.js`, `co_governor.js`, `de_knob-info.js`, `pa_selection.json`, `docs/code/cd_map.md`.

---

## S.3 · THE RULES BOOK REPLACED

`rules.md` was 2,181 lines and 27,788 tokens, read whole every session, ordered by date of discovery.

It is now `archive/2026/rules_2026-07-28_superseded.md`, and `rules.md` is a 249-token signpost.

**`docs/newRules/` is six files, 117 subjects, ordered by the moment a law fires** — orient, decide, shape, report, close. Every subject is five paragraphs in one shape: LAW · COST · MECHANISM · TRAP · TEST.

**Four real conflicts were resolved.** §3 and §31 contradicted each other on summary timing and had for six days. §8 was 21.3% of the file describing mostly dead code. Measurement law was scattered across seven sections. The Delivery Law was amended: the harm was ever only *rendering* a large `.md` in chat, never writing one.

**R.0 THE STARK CLAUSE** was added at the top, at Noon's direction.

---

## S.4 · THE TOKEN SYSTEM

**`AiTokenSetup/tokenRouter.txt`** is the boot manifest. It states the session level and the read order, and nothing outside it is read at boot. `SESSION 11` is the recheck — the whole system re-costed from measurement.

**`AiTokenSetup/TokenSpendingRules.md`** is the ten-level ladder. It halves from 256 words to 15 across levels 1–5, then grows ×1.6 to 750 while the paragraph count never moves again. **Level 5 is the floor of the system**; everything costs more in both directions.

**A subject is five paragraphs, and a subject needing more gets another block of five** — `1.00`, `1.01`, `1.02`. The `.NN` count is the learning curve and costs nothing to collect.

**The ladder governs prose only.** Tables, code, numbers and listings are exempt, because a five-paragraph cap on a measurement would force dropping readings or inventing them.

---

## S.5 · THE RAW / WORK SPLIT

**`SDocs/` is the RAW tier** — everything long and complete, never read at boot, opened by name. **`docs/` is the WORK tier** — Level 5, read by route.

**Indexes replaced piles.** `su_index.md` holds 23 sessions at five lines each — 51,800 tokens down to 3,099. `th_index.md` holds 13 thoughts — 16,000 down to 1,700. `to_todo.md` was compressed 19,150 bytes to 5,816.

**The insight was not to compress 36 files into 36 smaller files.** Only the newest summary was ever read at boot, so compressing the other 21 bought nothing. One index, one subject per session, was the right shape — the same insight as the todo index.

**`to_index.md` was generated** by `scripts/gen-todo-index.mjs`: 305 open items, 68 with a named destination, 10 unresolved.

**`docs/coll/` was created** as the collaboration ledger.

---

## S.6 · FOURTEEN TEACHING DOCUMENTS

`SDocs/code/` now holds fourteen Level 10 documents covering roughly 16,600 lines of the hottest code, at about 41,500 tokens — a ratio near 1:9.

**`core/` is 100% covered** across seven documents. **`physics/` and `rendering/` are 100% covered** — together 78% of the frame. `debug/` is about 45%, `input/` about 29%, and `main.js` is done.

**Each document ends with what is NOT measured**, which is the part that will age best. The gravity wall's four paths are not separately bracketed; the 90ms attributed to `gravGridNear` is inferred from counter ratios, not read.

**The single highest-value measurement available in the engine is four brackets inside `applyGravity`** — one per path — before any redesign of the 54%.

`docs/code/cd_map.md` is the boot-level index to all of it, and `cd_tree.md` is the repository map.

---

## S.7 · THE ARCHIVE LAW

Late in the session Noon established that **nothing in this repository is ever deleted.** A file that stops being useful is moved to `archive/` and kept.

**Claude never deletes a file and never proposes deleting one** — not as an option, not in a list. The stated reason is exact: a deletion offered at the wrong moment gets a tired yes, and the file is gone forever.

Two deletions from earlier in this session were **restored**: `ui_planet-inspector.js` and a snapshot copy of the rules book, both now under `archive/2026/`.

**O.9 was rewritten as THE ARCHIVE LAW, O.9b THE ORPHANAGE added, S.60 corrected** from "delete it or wire it" to "wire it, or archive it," and **C.3b** added: the archive travels complete inside every zip, because an archive left out of the artifact has quietly performed the deletion it avoided.

`scripts/find-orphans.mjs` reports orphans and **moves nothing.**

---

## S.8 · CONFIRMED, UNCONFIRMED, AND OWED

**Confirmed:** every `.js` passes `node --input-type=module --check`; every `.json` validates with Python; no dangling references remain to the cut module.

**Unconfirmed — nothing in this session ran on the POCO.** The blur mask ships at VEIL and has never been measured. NOON's four siege constants are derived from √(GM/r) and typical particle mass, not tuned against play. The boot-cost figures are byte counts through a ±15% estimator, not token counts from a tokenizer.

**One correction made mid-session:** the boot cost was first reported as ~8,500 by comparing two things separately and adding them without ever summing the boot list. The true figure at that moment was ~24,000. Two of the largest items had never been counted.

**Still owed from before this session:** the zero-planet MsProbe screen, the `smooth` reading, and n=96 on the POCO. None were taken.

**The crossing — panels canvas→HTML versus buttons HTML→canvas — remains unsettled and still blocks everything downstream of it.**
