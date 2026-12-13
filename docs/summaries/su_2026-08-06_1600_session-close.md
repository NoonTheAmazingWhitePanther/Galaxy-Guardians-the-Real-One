# GG443 — PirateHorse 1.022 → **SuperHorsePirate 1.000**

*written 2026-08-06 · the session that gave the work a way out of the phone,
then gave the project a new name and nearly broke its own history doing it*

---

## THE ARC

Five things shipped. Only the first was planned.

1. **THE CHECK** — one composed device test, plus the law that a zip is not complete until it has run.
2. **THE CARRY** — the clipboard as a real egress channel, because on this device it is the only one.
3. **THE SESSION CLOCK** — sixty continuous minutes and the app asks you to stand up.
4. **THE MISSION** — the energy argument, the atomic zoom, the corpus format, `Series/` and `Movie/`.
5. **THE ERA** — `SuperHorsePirate 1.000`, and the ordinal that had to be saved.

---

## 1 · THE CHECK, AND §7

**`/CLAUDE.md` §7:** a complete platform zip is only complete after THE CHECK
has run on the device and its Ms have been reported. The Node gates prove the
code **loads**. THE CHECK proves what it **costs**.

Two verbs had to exist first — the test as described could not be written:

| verb | reads |
|---|---|
| `mask` | RESKIP % = (60−keysOn)/60, the fps the mask is *asking* for, held/churn/released. Drives ADAPT, M1 and RED from a recipe. |
| `power` | %/hour and hours-from-full. Anchors, then divides. Refuses on a charger, refuses under ten minutes. |

The mask controllers shipped in GG442 reachable only from the piano footer —
**the same fault as `queOpsPostLane` in a different costume.** A feature nobody
could *measure* rather than one nobody could *switch on*.

`run the-check` — ~15–20 min, six parts, floor read at both ends.

## 2 · THE CARRY — the finding that reframed everything

> *"I have no access to the files at all… I literally do not know where the
> files are being downloaded."*

**Every export this project has ever written on that device was real, correct,
and permanently stuck.** Which made §7 — written one turn earlier —
**unsatisfiable at the instant it was declared.**

The clipboard works. The paste target truncates silently. So: numbered parts.

```
COPY 1/5 → tap → clipboard holds part 1 → COPY 2/5
##GG-CARRY 2/5 v1 id=A7F3 c=3c9a1b2e n=5 t=9f01aa##
```

**The button advances only if the copy actually succeeded.** On a channel that
is the only channel, a confident lie is worse than a blunt failure.

`carry vault` takes every localStorage key. `carry paste` lands it in Chrome,
refuses a partial payload, requires a second tap before overwriting.

## 3 · THE SESSION CLOCK

Asked for by name — back, water, walking. **A break is a gap of fifteen
minutes, not a page reload**; this app is reloaded dozens of times an hour and
a clock that reset with the page would never once reach the hour it exists to
catch, while looking like it worked. Off forever with one tap.

## 4 · THE MISSION, WRITTEN DOWN

**The number that reframes the pitch:** ICT is ~4–6% of global electricity;
**user devices consume more than networks and data centres combined**; and
**~36% of the footprint is embodied** — spent before the device is switched on.

Two conclusions, both things this engine already does. *The frame is the unit*
— a floor is paid every frame, forever, on every device. And **the equity
premise was always a carbon premise**: if a third of the carbon is manufacture,
keeping a cheap phone useful for two more years is the most effective thing
software can do about it.

**And the honest paragraph beneath it:** none of the power claims have been
weighed. The 15Hz thesis is a hypothesis with a mechanism. `power` has never
run beside a 60Hz control. One run settles it.

New todo sections: `R` (45-byte history segments), `E` (energy), `Z` (atomic
zoom — one sign flip from the gravity solver), `V` (the explainers).
`scripts/gen-clip-scripts.mjs` cut **23 clip drafts** from `docs/thoughts/` —
the scripts already existed, because a thought file is a belief, a break and a
law, which is exactly a 60-second unit.

`Series/` is public. `Movie/` is gitignored. **GPL is a one-way door; film IP
earns the opposite way.** They touch at the end card only.

## 5 · THE ERA — and the bug that nearly shipped

`PirateHorse 1.023` → `SuperHorsePirate 1.000`. The rename is free. **The reset
is not.**

`VERSION_ORDINAL` = `MAJOR×1000 + SERIAL` is what the history bank and the
corpus sort by. A bare reset computes **1000** against yesterday's **1023** —
every reading from now on sorting as *older* than every reading before it.
Silently. In a field nobody reads directly. **No gate would have caught it.**

Fixed with an era digit:

```
ordinal = ERA·10⁴ + MAJOR·10³ + SERIAL
PirateHorse 1.023 → 11023   ·   SuperHorsePirate 1.000 → 21000
```

Legacy rows are repaired **on read** (`normalizeOrdinal`), not migrated — a
migration can only be run once and got wrong once, and `carry vault` exists
precisely so vaults arrive from browsers that have never seen this code.

**And it half-failed while being fixed.** `bump-version.mjs --era` bumped the
version, bumped the era, computed the ordinal correctly, printed success — and
did not close the era-1 lineage row, because the pattern was a regex *literal*
and a regex literal does not interpolate `${era}`. No match, no error, no
report. Caught only by printing the file instead of trusting the exit code.

*A green run is not a result*, again, in the act of writing about it.

---

## GATES AT SuperHorsePirate 1.000

```
check-carry            224 PASS · 0 FAIL   x5
check-the-check        541 PASS · 0 FAIL   x5
check-red               48 PASS · 0 FAIL   x30
check-lane-adapt        35 PASS · 0 FAIL   x30
check-animops           28 PASS · 0 FAIL   x30
check-auto-m1           20 PASS · 0 FAIL   x30   ← still a coin, still G.1
check-free-names-ast   413 files · 0 free names · 0 parse failures
check-dropped-imports  173 files · 0 findings
check-boot-graph       6/6 entry graphs evaluate
```

## WHAT IS STILL UNMEASURED

**Nothing in era 2 has touched hardware.** Every number in this document is
from Node. The stamp body is still 1.015's export.

`ph_tick.js` is still 976 lines (`S.1`). `co_render-pulse.js` is still 420
(`S.2`). Both sat on the split watch all session and both were outranked —
first by a test that did not exist, then by a channel that did not exist.

**First thing next session: `run the-check`, cold and unplugged, then
`carry all`.** That is the whole agenda, and it has been the whole agenda for
two artifacts.
