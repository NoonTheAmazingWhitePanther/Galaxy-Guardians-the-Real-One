# GG443 — PirateHorse 1.022 → 1.023

*written 2026-08-06 · the session that gave the work a way out of the phone*

---

## THE SHAPE OF IT

Three things were built, and only the first was planned.

1. **THE CHECK** — one composed device test, and the law that a zip is not
   complete until it has run.
2. **THE CARRY** — the clipboard as a real egress channel, because on Noon's
   device it is the only one that exists.
3. **THE SESSION CLOCK** — sixty continuous minutes and the app asks you to
   stand up.

The second was discovered mid-session and is the most important thing in the
artifact. The third was asked for by name and belongs beside them.

---

## 1 · THE CHECK, AND THE LAW

**The law, now `/CLAUDE.md` §7:** a complete platform zip is only complete
after THE CHECK has run on the device and its Ms have been reported. The Node
gates prove the code LOADS. THE CHECK proves what it COSTS.

GG442 is the case that produced it: six defect fixes, four mask controllers and
a whole version scheme shipped on Node evidence, closing with *"No device run.
Every number in this document is from Node."* Nothing in it was wrong. Nothing
in it was known.

**Two verbs had to exist first**, because the test as described could not be
written:

| verb | what it reads |
|---|---|
| `mask` | RESKIP % = (60−keysOn)/60, the fps the mask is *asking* for, held/churn/released. Drives ADAPT, M1 and RED from a recipe — they shipped in GG442 reachable only from the piano footer. |
| `power` | %/hour and hours-from-full. First call anchors, second divides. Refuses on a charger, refuses under ten minutes, UNKNOWN where `getBattery` is absent. |

The mask controllers being thumb-only was **the same fault as `queOpsPostLane`
in a different costume** — a feature nobody could MEASURE rather than one
nobody could switch on. Both are invisible the same way: nothing throws.

**`run the-check`** — ~15–20 min, six parts. The `ms-0/85/140` battery
unchanged inside it, plus the three arms never yet run: `queOpsPostLane` 0 vs 1,
`animTimebase` TICK vs CLOCK, and the mask under off/adapt/m1/red. Floor read at
**both ends**, because a run that cannot detect its own drift cannot be trusted
to report anything else.

---

## 2 · THE CARRY — the finding that reframed the session

Noon, mid-session:

> *"I have no access to the files at all even if I export it to gg txt file.
> No access and no search result when I search for it. So I literally do not
> know where the files are being downloaded."*

**Every export this project has ever written on that device was real, correct,
and permanently stuck.** `share` has no picker. `download` writes somewhere the
OS will not disclose. A file search returns nothing. THE CHECK would have
produced twenty minutes of measurement that could not leave the phone — which
means §7, written one turn earlier, was **unsatisfiable at the moment it was
declared**.

The clipboard works. Its one constraint is that the PASTE TARGET truncates —
silently, keeping the head, dropping the tail, producing text that is
well-formed and simply stops.

**So the fix is not a bigger copy. It is a copy that knows it is partial.**

```
COPY 1/5  →  tap  →  clipboard holds part 1  →  button becomes COPY 2/5
```

Every part carries its own header:

```
##GG-CARRY 2/5 v1 id=A7F3 c=3c9a1b2e n=5 t=9f01aa##
```

`id` so two carries cannot be spliced · `c` catches a truncated paste ·
`t` catches a missing part · `n` in *every* part, so part 3 alone proves parts
1, 2, 4 and 5 exist.

**The rule the panel obeys: the button advances only if the copy actually
succeeded.** A panel that advanced on tap would let someone walk 1/5→5/5 with a
blocked clipboard and finish believing the work was out. On a device where this
is the only channel, a confident lie is worse than a blunt failure.

**`carry vault`** serializes EVERY key in localStorage — not a curated list,
because a curated list is one commit behind the code and quietly drops whatever
was added last. `carry paste` lands it on the other browser, refuses a partial
payload outright, and requires a second tap before it overwrites.

That pair is the migration path to Chrome. It is not elegant. It is the
difference between carrying months of benchmark history across and starting the
tests again from zero.

**And the warning that goes with it** (`ui_webview-warn.js`, once, on first
trapped boot): in a WebView the settings, history and benchmarks live only in
that shell's storage, cannot be moved to Chrome, and are destroyed permanently
by a cache clear. Everything looks like it is working right up until it is gone.

---

## 3 · THE SESSION CLOCK

> *"Back problems, stretching, walking, drinking some water, taking a shower
> etc. I sometimes get lost here with time."*

Sixty continuous minutes and a card appears. Stand up, roll the shoulders back,
water, walk, look far away.

**The one hard part was defining a break.** Not "time since page load" — this
app is reloaded dozens of times an hour and such a clock would never once reach
sixty minutes, while *looking* like it worked. So the clock is **persisted**,
and the rule is a gap: continuous session = time since the last absence of ≥15
minutes. Reload, tab switch, screen off, a five-minute pause — all the same
sitting, because none of it is a break.

It ships unGated, for everyone. It does not block the canvas, does not pause the
sim, and turns off permanently with one tap — a health prompt that cannot be
refused stops being a kindness.

---

## GATES AT 1.023

```
check-carry            224 PASS · 0 FAIL   x5   (new, static)
check-the-check        541 PASS · 0 FAIL   x5
check-red               48 PASS · 0 FAIL   x30
check-lane-adapt        35 PASS · 0 FAIL   x30
check-animops           28 PASS · 0 FAIL   x30
check-auto-m1           20 PASS · 0 FAIL   x30   ← see below
check-free-names-ast   413 files · 0 free names · 0 parse failures
check-dropped-imports  173 files · 0 findings
check-boot-graph       6/6 entry graphs evaluate
```

**`check-carry` asserts by ROUND TRIP, not by example.** Every case cuts real
text, rejoins it, and demands byte-equality — 224 claims across 7 sizes × 5
ceilings, in order and reversed with junk between, plus over-long-line hard
splits, plus detection of missing / truncated / edited / spliced payloads. A
test that only checked "five parts came out" would pass on every bug worth
catching, because a chunker that drops a line still produces parts that copy
and paste cleanly.

**`check-auto-m1` is still a coin and is still not fixed.** Clean ×30 three
separate times this session; one failure in the sixty runs taken between two of
those sweeps:

```
FAIL  1 spurious step in 300 verdicts at rate 0.5
```

~1 spurious step per 27,000 verdicts. **Not a defect in M1 — the GATE asserts
exactly zero where the mechanism only promises rare.** Needs a bounded rate or a
seeded RNG. Filed as `G.1`, not fixed, because it is Noon's call which.

---

## WHAT IS STILL TRUE AND STILL UNMEASURED

**Nothing in 1.023 has touched hardware.** Every number in this document is
from Node. The stamp body is still 1.015's export. That is now stated at the
top of ZIPSTAMP rather than discovered later — but it is the same gap, and
1.023 exists to close it: the platform now contains both the test and the only
channel by which its results can leave the device.

`ph_tick.js` is still 976 lines (`S.1`). `co_render-pulse.js` is still 420
(`S.2`). Neither was touched; both were the ritual's split watch and both were
outranked by an egress channel that did not exist.
