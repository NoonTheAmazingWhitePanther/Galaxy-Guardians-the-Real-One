# su_2026-08-05_0740 — SESSION CLOSE · PirateHorse 1.000 → 1.012

*Level 6 · route: THE CLOSE · continues `su_2026-08-04_0933` (GG439 → GG442)*

---

## THE HEADLINE

**The instruments got built, then they got measured, then three of them turned
out to be wrong — and the measurement is what caught all three.**

`run fidelity-check` returned **14 PASS, 0 FAIL, 0 UNKNOWN**, with the
conservation laws holding exactly. That was the first device reading behind four
sessions of building. Everything after it was the device correcting the desk.

---

## 1 · THE VERSION ERA

`PirateHorse 1.000` was declared and the serial has reached **1.012** — thirteen
artefacts, each one `+1` by `scripts/bump-version.mjs`, none named by hand.

**The reason it arrived with the history bank and not before it:** two runs of
the same template are only comparable if you know what changed between them, and
the only honest answer to *what changed* is a build number. Session ids name a
conversation; **GG441, GG441b, GG441c and GG441d were four artefacts under a
scheme that could not count.**

Every bump archives the outgoing `readme.md` to `docs/archive/readme/` under the
version it belonged to. **Thirteen readmes now sit there** — a Control-Z readable
by anything that can read a file.

---

## 2 · WHAT THE DEVICE FOUND, IN ORDER

### 2.1 · THE COUNTERS WORK

```
4332 sun == 4332 planet == 4332 particles      exactly
springs      94.46%   31206 / 33036            1,830 unsolved
collisions   9730 body pairs -> 41 particle tests -> 0 resolved
tunnel risk  0
```

**Two findings that only exist because a denominator was added three days
earlier.** `springsDue` did not exist until 1.000 and nobody could have seen the
5.5% gap. `collisionPairsTested` did not exist and nobody could have known the
collision phase is **99.6% broad phase** — `9730` is exactly `C(140,2)`.

### 2.2 · THE PICKER WAS PRESENT AND DEAD

`caps` said `file picker ✓ yes`. It threw `AbortError` **instantly**, three times
in one transcript, with no dialog.

**Two bugs behind that, both mine.** First, `clipboard.writeText()` ran before it
and **awaiting anything consumes transient user activation** — declared as
**O.6h: spend the user gesture first.** Second, a phantom abort read as "the user
cancelled" and **killed every remaining rung**: no picker, no clipboard, no
download. Fixed by timing it — a cancel arriving in 40ms was not performed by a
human.

**Feature detection is not capability.** `typeof fn === 'function'` says a name
is bound and nothing about whether it works.

### 2.3 · THE SHARE WAS NOT BROKEN, WHICH WAS WORSE

A 574-byte report went out at 16:02:01. `run ms-85` started at 16:02:23. **The
share fired 22 seconds before there was anything to send** and reported the log
truthfully.

Behind it: an empty transcript was **delivered politely**, and only 4 of 32
recipes armed the button. Both fixed — empty payloads are refused by name, and
`_runList` arms on **every** plan completion rather than in 32 places.

### 2.4 · AND THE ONE THAT COST 7ms FOR THREE DAYS

**`SunAtlas._keyOf` quantized the sun's colour to 8. The colour animates.**
`getSolarColors` cycles on a 1.67s loop; blue traverses 110 → 65 → 235 at ~1.4
units per frame, crossing an 8-wide bucket every ~6 frames. **The atlas rebaked
about ten times a second, and each rebake redraws ~50 frames of gradients and
paths across four sheets.**

Noon found it from the other end — *turn it off completely and it goes back to
50fps* — which is the whole diagnosis in one sentence.

**The same trap is documented sixty lines away**, in `re_sun.js:55`, titled
*THE QUANTIZED KEY (Noon 2026-07-26)*, where it cost 2ms and was fixed in July.
**I read that comment while writing the blit and still keyed on colour.**

Colour is out of the key entirely: **600 frames of the real cycle now produce one
key change, against ~100.**

**It reframes everything measured about this atlas before 1.012 — those readings
measured the rebake, not the blit.**

---

## 3 · WHAT WAS BUILT

| | |
|---|---|
| **W.FIDELITY 1–2** | eight counters, the register, the self-test, the conservation laws |
| **AnimOps** | the second queue — advances indices, computes nothing, guarantee is a `throw` |
| **Sun atlases** | four families, tentacles as a recorded 96-tick loop, exact by modulo |
| **Templates + MORE** | 15 templates · 33 preconditions · 32 eye items |
| **Share + CAPS** | five delivery rungs, each reported, plus a capability probe |
| **History bank** | every run, with its version, its floor, and a verdict that mostly refuses |
| **Todo bank** | todos that know which build they were written on, and which closed them |
| **Version** | `PirateHorse 1.NNN`, `+1` per zip, readme archived per version |
| **Profile** | name, hours, and a preference bundle that crosses browsers |
| **Frame** | drag, resize, centred, remembered |
| **`/CLAUDE.md`** | first file read, with a project merge section |

**Laws declared:** `O.6b` bot tests · `O.6c` the bake law · `O.6d` two queues ·
`O.6e` the surface test · `O.6f` the keyboard · `O.6g` preferences are saved ·
`O.6h` spend the gesture first · `H.1–H.7` the history manual.

---

## 4 · THE THREE HARNESS FAILURES, WHICH ARE THEIR OWN LESSON

**The DOM shim's `localStorage` was a no-op stub.** Every check that touched
storage passed **by doing nothing**.

**The shim's `appendChild` was a noop.** A panel that rendered nothing and a
panel that rendered correctly were indistinguishable.

**`scanKeys()` depended entirely on enumeration** — a `localStorage` without
`key()` would have produced an empty bundle and **reported success**, which is
the worst failure a backup feature has.

**All three are the same shape as the bug they were meant to catch.** The
empty-set green tick has now appeared in the physics register, the audit
sections, the recipe surface, and twice in the harness itself. It is the single
most repeated fault in this repository's history.

---

## 5 · WHAT IS OWED, IN ORDER

1. **The sunAtlas A/B at 1.012.** Everything before it measured a thrashing bake.
2. **`W.GUI60 T0`** — the GUI still has no draw-call counter. `DrawCallCounter`
   wraps seven passes and every one is the world.
3. **`W.PRESENTER`** — `js` was 42ms of a 110ms frame at `renderScale 0.25`.
   Halving every line of JavaScript leaves 8.3fps at about 10. **Only one of
   `rs_02`'s four levers is untried: presents performed.**
4. **`W.COLL-BROAD`** — `C(140,2)` body pairs for 41 particle tests.
5. **`W.SPRINGS-GAP`** — 1,830 unsolved springs, one counter split from an answer.

---

## 6 · WHAT THE NEXT CONVERSATION MUST NOT REPEAT

**Read `/CLAUDE.md` first.** It is the first line of the read order now, and its
§2 is the rule this session most needed: **when a fix and a generalisation both
present themselves, ship the fix and file the generalisation.**

**Do not trust a cache key containing anything that animates.** Twice now.

**Do not trust a green tick from a harness that has never gone red.** Three times
now.

**Do not read the pre-1.012 sun numbers as blit costs.** They are rebake costs
wearing a probe label.
