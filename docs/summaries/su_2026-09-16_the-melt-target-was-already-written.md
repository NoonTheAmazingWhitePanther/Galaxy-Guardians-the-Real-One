# su_2026-09-16 — THE MELT TARGET WAS ALREADY WRITTEN

*SYANIN 1.013 · ordinal 41013 · era 4 · alpha*
*opened on 1.012 / 41012 · closed on 1.013 / 41013*

---

## WHAT THIS SESSION WAS

Opened on a complaint, not a bug report: planets don't melt into the sun,
they dissolve where they stand, and burning debris "just disappears" instead
of being absorbed. Three separate gaps, found by reading the actual draw and
tick code rather than assuming the prose in prior sessions matched it.

No device was available. Everything below is STRUCTURAL, resolved from
source and proven by a new Node gate — none of it is a millisecond.

---

## THE THREE FINDINGS AND FIXES

### A · BODY DEATH WAS A DISSOLVE, NOT A MELT

`re_bodies.js`'s `_dying` render shrinks and fades a body's radial gradient
in place — `cx/cy` were never touched. Separately, `he_burning-system.js`
already had `getMeltTarget()` — a real blend-toward-nearest-heat-source
function — written and **called from nowhere**. Dead code sitting next to
the exact gap it would have closed.

Fixed by wiring it: `ph_creation.js` calls `getMeltTarget()` once when
`_dying` is set and stores a fixed start/target pair; `pt_split.js`'s
`compactDead` lerps `body.cx/cy` between them every tick, using the same
`AnimOps.index` the fade already reads. Runs after `updateCOM` in the same
tick, so it wins for render even though `updateCOM` will pull `cx/cy` back
toward the dying particle-centroid first.

### B · DEBRIS DIED FASTEST WHILE HEADING FOR THE SUN

`pt_loose.js`: hot debris (`isBurnt && inBurnZone`) decayed at `meltRate *
dt * 2.5` — the single fastest decay branch in the file — in the same branch
that nudges velocity toward the sun. Life and position were two independent
tracks; life almost always hit zero before position arrived. "Absorbed into
the sun" was actually "died mid-flight, looked similar by accident."

Two real options existed: make arrival the actual death condition (stronger
pull, no decay boost), or slow the existing decay clock so debris survives
most of the trip. Noon chose the second — cheaper, doesn't touch the
kill-radius logic, still a timer underneath rather than a true arrival
check. `2.5 → 0.6`, one line, disclosed as still-a-clock in the comment
above it.

### C · SIX MATERIALS, ONE MATERIAL

`ma_base-material.js` spread a single `sharedThermal` object into all six
materials — meltPoint, vaporPoint, specificHeat, density identical across
Ember through Gold, only `baseColor` differing. Disclosed as a placeholder
in the file's own comment, not something inferred. Springs read zero
material data at all: `makeSpring`'s `stiff`/`breakAt` came from flat
`config.SPRING_K`/`BREAK_MULT`, no material argument anywhere in the chain.
One spring quality existed in the whole engine.

Fixed by giving each material its own numbers — still placeholder, still
not measured, now per-material instead of once — and two new multiplier
fields (`springStiffMult`, `springBreakMult`) read by `makeBody` at
spring-creation time. `pt_springs.js` itself is untouched: it still reads
one flat number per spring, core-immutability intact; only the baked-in
value now varies by what the body is made of.

---

## THE GATE

`check-melt-material.mjs` — new, 81st gate. Sections 1–3 import
`ph_creation.js`/`ma_base-material.js` under the DOM shim and call the real
functions (`makeBody`, `splitDeadParticles`) rather than describing them.
Section 4 is a source-literal guard on the `pt_loose.js` multiplier —
`pt_loose.js` itself pulls in too much per-frame machinery to import
headlessly for one number. `--mutate` corrupts each section's real measured
value and re-asserts the same claim; all four fire (4 FAIL under mutation,
9 PASS clean). Not decorative.

## THE UNRELATED THING THE CLOSE SEQUENCE FOUND

A clean unpack of this session's own work zip carries no `node_modules`.
`acorn` and `gpt-tokenizer` absent turned the gate run into 65 PASS / 6 FAIL
/ **10 CRASH** across 81 — thirteen percent of the suite silently
unmeasured, same failure mode already written up in
`su_2026-08-29_the-empty-stage-was-not-empty.md` for the prior artifact.
`npm install` recovered all ten; three runs afterward landed byte-identical
at 76 PASS / 5 FAIL / 0 CRASH — the standing 5 FAILs, plus the new gate now
counted in PASS. `check-budget.mjs` in estimate mode (no tokenizer) showed 3
budget overages that vanished under the real tokenizer: the estimate
fallback overcounts, and this was the second artifact in a row to
demonstrate it live rather than by inspection.

---

## STANDING, UNCHANGED

Nothing here has been on the POCO. `hello knobs → hello → rates` is still
first in queue, twelve artifacts running now. The debris pull-vs-decay race
(Option B) is explicitly unmeasured against real frame timing — if the
POCO shows debris still dying before arrival, this multiplier moves again.
Material numbers are flavor, not research, on both the thermal and spring
side.
