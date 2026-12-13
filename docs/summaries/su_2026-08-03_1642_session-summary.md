# su_2026-08-03_1642 — GG440 · THE COUNTERS, THE METER, AND THE LAW THAT MAKES THEM STICK

*Session GG440 · Level 6 · route: THE CUT, then THE CLOSE*

---

## THE HEADLINE

**W.FIDELITY steps 1 and 2 shipped in one session.** The missing counters, and
the meter that reads them. **Nothing has run on the POCO.** Every number the
meter prints is unconfirmed and the summary says so before it says anything
else.

**Two laws declared:** `O.6b` — every knob earns a bot test, in the same turn.
And the biggest item on the board, `W.CHECKUP` — the global audit — which O.6b
is the precondition for.

---

## 1 · THE PRIME IS DISCHARGED, AND THE ROUTER STILL SAYS OTHERWISE

`node scripts/split-ledger.mjs` → **0 waiting · 0 split · 5 fenced · exit 0.**

O.14 says the Prime stands until the ledger exits zero. It does, and it has
since GG438. But `AiTokenSetup/tokenRouter.txt` still carries the Prime block
*above the boot line* — read before the level is stated, still saying "26
waiting, 1 fenced". **A discharged law sitting where a live one is read first.**
Rewritten this close, with the discharge and its date, so it reads as history
rather than as an instruction.

**New standing obligation, Noon:** every session opener declares the **five
biggest files** in the repository, so a needed split is visible without asking.
Written into the router.

| lines | file | state |
|---:|---|---|
| 976 | `js/physics/ph_tick.js` | fenced *(946 → 976 this session)* |
| 651 | `js/debug/de_benchmark.js` | fenced — slated for recreation |
| 559 | `js/input/debug/id_down.js` | fenced — one method |
| 451 | `js/main/mn_loop.js` | fenced — one function, and it IS the frame budget |
| 419 | `js/debug/panel/pn_build.js` | fenced — one loop |

Sixth is `re_accumulator.js` at 399, one line under the gate. **Everything over
400 is one of the five fences; nothing unfenced is close.** Noon's ruling: the
fences stay fenced until they grow.

---

## 2 · THE COUNTERS — W.FIDELITY STEP 1

Three files: `de_physics-counter.js`, `ph_tick.js`, `ph_collisions.js`.

| counter | where | what it answers |
|---|---|---|
| `springsDue` | both spring paths | the denominator under `springsSolved` |
| `gravNearChecks` | grid near ring | ← was `gravityChecks` |
| `gravFarNearChecks` | ghost far-COM near list | ← was `gravityChecks` |
| `gravLegacyChecks` | legacy O(N) walk | ← was `gravityChecks` |
| `collisionPairsTested` | body-pair loop | pairs that paid the COM distance math |
| `collisionPairsNear` | body-pair loop | pairs that built a particle grid |
| `collisionsTested` | cell scan | particle-pair distance tests |
| `collisionsTunnelRisk` | the rejected branch | could a pair have crossed unseen |

### TWO DEPARTURES FROM THE PLAN, BOTH DELIBERATE

**`gravityGridSamples` was REMOVED, not renamed.** It fired in the same branch,
under the same condition, one line above `_gGrid++`, with no exit between them.
**Two names for one number** — the second-copy fault R.0 exists to prevent,
sitting in the counter module the whole time. `gravGrid` is the field-sample
count. No consumer outside the module referenced either key; the physics panel
walks `stats` and `_labels`, so a new counter earns a row by existing (O.5).

**It is `collisionsTunnelRisk`, not `collisionsTunneled`.** A tunnel cannot be
proven without the previous positions. This counts pairs whose relative travel
over the check interval exceeded their current separation, so a clean
pass-through was geometrically *possible*. It ignores direction, so it
**over-reports** — the safe failure for a gate that must read zero before any
stride ships. **A counter named for proof that only measures possibility would
be a lie.** The register row in `wi_fidelity-register.md` needs renaming.

### THE COST, STATED BEFORE IT IS MEASURED

The three gravity sites were `PhysicsCounter.add()` **per particle** — about
**18,500 gated calls a frame at 140 bodies**, to measure a function the same
rules forbid bracketing (§42). They are now `++` on module locals joined to the
existing path-mix block and flushed once per tick.

**`physics.tick.gravity` should therefore get slightly cheaper.** That is a
change to the baseline every gravity reading is compared against, and
`ph_tick.js`'s fence reason reads *"unfence when the gravity number moves."*
**The number may have just moved for a reason unrelated to the optimisation the
fence protects.** First device act: `avg` or `curve` against GG439's
`3.06us x particles`, before anything is built on top.

`interBodyCollisions()` gained one parameter — `checkDt`, passed `scaledDt` from
`ph_tick.js:779`. Collisions run once per tick at the last substep, so the
window a pair could cross unseen is the whole tick, not the substep.

---

## 3 · THE METER AND ITS SELF-TEST — W.FIDELITY STEP 2

**New file: `js/debug/ai/ai_fidelity.js`, 318 lines.** Wired into the console
barrel and the verb table; two recipes added to `rc_core.js`.

```
fidelity        the register: per channel, state, exact %, denominator
fidelity test   the self-test: PASS / FAIL / UNKNOWN
fidelity raw    every counter, unshaped
run fidelity-check    reset → test → spawn 60 → warm → test → spawn 80 → warm
run fidelity-now      test + register, disturbs nothing
```

**The register reports five states, not two** — REAL · APPROXIMATED · CACHED ·
STALE · SKIPPED — plus **UNKNOWN**, which is first-class. Channels with no
counter are *named in the output* rather than omitted: heat transfer, loose-vs-
planet collisions, the FutureCache live/ghost split, and accuracy on every
channel. **A register that lists only what it can measure reads as if the
measured set were the whole engine.**

### THE SELF-TEST IS THE VALUABLE HALF

Nine checks. Four are structural — the read door, the surface against an
**explicitly named** key list, label symmetry, and the gate. One is an install
check: the removed keys `gravityChecks` / `gravityGridSamples` must be **absent**,
which catches an unzip that did not land before any number is believed.

**The rest are conservation laws, and they are the real find.** `applyGravity`
takes exactly one sun road and exactly one planet road per particle per substep,
so each family must sum to `particlesIntegrated`:

```
gravSunMap + gravSunExact  ==  gravGrid + gravGhostFar + gravLegacy  ==  particlesIntegrated
```

**A gravity path added without a counter shows up here and nowhere else.**

### AND THE HOLE IT IMMEDIATELY FOUND

`particlesIntegrated` is counted inside the substep loop **unconditionally**.
The path mix is flushed only when `GravityField.ghostMode` is false. **Two
counters over one loop with different exclusion rules** — so a window
containing FutureCache ghost ticks legitimately shows mix < particles. The test
detects the condition and reports which side it is on instead of failing blind,
and the asymmetry is written into the code rather than papered over. **It should
be resolved, not documented forever.**

---

## 4 · O.6b — EVERY KNOB EARNS A BOT TEST

**Declared by Noon.** A knob, counter or customization that ships without a test
in the AI console is a claim nobody checked. The test is written in the same
turn or the knob is not done.

**The second thing it buys is larger than the first: a suite that passes is the
only proof the console itself still runs.** `ai_say.js:66` held a free `state`
that threw on any chip and all 28 recipes, and it shipped, because nothing
routinely exercised the bot.

**Three verdicts, never two.** UNKNOWN is what an honest instrument says when it
was not given enough to decide, and collapsing it into PASS is the empty-set
green tick that shipped three times in one day in GG439.

**Trap written into the law:** a test that enumerates its own subject cannot
notice the subject is missing something. Name the expected surface explicitly.
`ai_fidelity.js@EXPECT_KEYS` is the shape.

---

## 5 · W.CHECKUP — THE MAJOR NEXT WORK

Noon's reason: *"we might continue to build on a not working system so we need
to make sure."* Full argument in
`docs/thoughts/th_2026-08-03_the-global-checkup.md`.

**Four failure kinds, never one column:** CRASH · DEVICE · ACCURACY · PICTURE.
**The fourth is the one no gate covers today, and the only one a user
experiences.** `renderMode` is the canonical case: knob, button, panel row and
console verb all agreeing with each other, and no renderer reading it. Every
static check passes it.

**A folder, not a file** — one instruction file per knob, per manual, per
customization, so a subject's test is written once and never touched unless the
subject changes. That is O.13 applied to verification, and it is Noon's answer
to *"we might need to wait for it so it be ready and not constantly change."*

**The constants argument is right and is not free.** A `const` is invisible to a
running bot. But a module-scope `const` may be inlined and a `let` anything can
write is a memory read, and `applyGravity` runs 9,288 times a tick. **Convert
one hot constant, take a `curve`, let the POCO vote.** The distinction that
dissolves most of the cost is READ versus WRITE: the bot must read everything
and know its address; it must write only the declared-changeable subset.
`ManualOverrides` already solved this shape with `set()` and `setMachine()` —
**exposure is a graded property, not a boolean.**

**Two instruments, and neither answers the other's question.** The `.mjs` says
what exists and what kind of thing it is; the AI console says what happens when
you move it. `acorn` is installed and already load-bearing in
`check-free-names-ast.mjs`, so half of this is a script away.

**First build: `scripts/gen-surface.mjs` and nothing else.** It ends with a
number this project does not have — how many things are there. **Refuse to build
the runner first:** a runner with three tests produces a report that says PASS
three times, which is worse than no report.

---

## 6 · CONFIRMED VERSUS UNCONFIRMED

**CONFIRMED — static, on the extracted tree:**

```
ESM parse                 374 / 374
JSON validate              37 / 37
check-free-names-ast      374 files · 0 free names
check-free-names          374 files · 0 findings
check-dropped-imports     173 files · 0 findings
check-boot-graph          6 / 6 entry graphs evaluate
check-anchors             62 rows · 62 resolve · 0 broken (5 refreshed)
split-ledger              0 waiting · 5 fenced · exit 0
```

**UNCONFIRMED — everything that matters:**

- `fidelity` has never printed on a device.
- `fidelity test` has never returned a verdict.
- The conservation laws are arithmetic on paper until the POCO runs them.
- The gravity cost change is predicted, not measured.
- `collisionsTunnelRisk` has never reported a number, so nobody knows whether
  it reads 0 in a normal scene — and the entire collision-stride argument
  rests on that.

**The first device act is `run fidelity-check`, then an `avg` on
`physics.tick.gravity` against 3.06us x particles.** In that order: the
instrument before the reading.

---

## 7 · A PROCESS FAILURE, RECORDED

**C.1c was breached.** The counters were delivered mid-session as
`GG440a-counters-drop.zip`. C.1c — THE ONE ARTIFACT LAW, declared by Noon on
2026-08-03 — says every update ends in a full zip and individual files are never
presented again, **no exceptions, no drop zips**. It supersedes C.1b, which is
what was actually followed.

**The cause is worth more than the apology:** `nr_05` was read by `grep` for
"deliver", which surfaced C.1 and C.1b and returned C.1c's COST paragraph
without its LAW paragraph. **A grep over a rules file returns lines, and a law
lives in a subject.** C.1b now sits above C.1c in the file, still reading as
live guidance, and the two contradict each other. **Resolved this close:** C.1b
is marked SUPERSEDED in place, pointing at C.1c.

---

## 8 · FILES TOUCHED

| file | lines | what |
|---|---:|---|
| `js/debug/de_physics-counter.js` | 138 | eight new counters, two removed, `active()` |
| `js/physics/ph_tick.js` | 976 | `springsDue` ×2 · check split ×3 · `checkDt` passed |
| `js/physics/ph_collisions.js` | 299 | four counters, gate sampled once, flush once |
| `js/debug/ai/ai_fidelity.js` | 318 | **NEW** — the meter and the self-test |
| `js/debug/de_ai-console.js` | 124 | barrel import + PARTS |
| `js/debug/ai/ai_util.js` | 148 | the `fidelity` verb row |
| `js/debug/maps/ai-recipes/rc_core.js` | 241 | `fidelity-check`, `fidelity-now` |
| `js/core/ms-probe/ms_maps.js` | 121 | anchor line comments refreshed |

**Docs:** `nr_01_orient.md` (O.6b) · `nr_05_close.md` (C.1b superseded) ·
`to_todo.md` (W.CHECKUP, W.FIDELITY 1–2 closed) · `tokenRouter.txt` (Prime
discharged, five-biggest rule) · this summary · `su_index.md` ·
`th_2026-08-03_the-global-checkup.md` · `docs/coll/`.

---

## 9 · WHAT THE NEXT CONVERSATION MUST NOT REPEAT

**Do not build on the fidelity numbers before `fidelity test` reads 0 FAIL on
the device.** The whole point of O.6b is that an unrun instrument is a claim.

**Do not read `ph_tick.js`'s fence reason as still true.** It says "unfence when
the gravity number moves." The number was moved this session by removing
per-particle counter calls, which is not the optimisation the fence protects.
Re-measure, then rewrite the reason.

**Do not start W.CHECKUP with the runner.** Start with `gen-surface.mjs`, and
expect the first honest output to be a large and slightly alarming number of
UNKNOWNs.
