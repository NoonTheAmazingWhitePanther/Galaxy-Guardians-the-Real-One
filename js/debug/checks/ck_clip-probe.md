# ck_clip-probe — WHAT A COPY SURVIVES

## file
D.3. `PAGE_CAP_DEFAULT` has been **8000 since the day it was typed**, and its own
comment says *"above CAP_MAX every destination this project has met has
truncated"* — a memory of destinations, not a measurement of one. Every export
budget in this project descends from that number.

## payload
`[00000]pppppppppppppppppppppppp[00032]pppp…`

**The payload locates its own cut.** A random string can only report that the
length changed; this one carries its offset every 32 bytes, so the readback names
the exact character the chain gave up at. *Shorter than I sent* is a symptom.
*Cut at 16384* is a finding.

No newline, tab, quote or backslash — each is something a destination may
normalise, and altered text would otherwise be read as a cut at the first altered
byte. A single space **is** included deliberately: whitespace collapsing is
exactly what a chat box does, and if it is happening we want to see it.

## read
Three separate facts, never collapsed, because they have different causes:

| | meaning |
|---|---|
| `cut` | the text ends. A length limit. |
| `altered` | a marker is present but moved. Something **rewrote** the payload. |
| `grew` | more came back than went out. |

**`altered` is the subtle one.** A destination that strips spaces returns
something *shorter* — which a naive length check reads as truncation, and which
would set a cap that fixes nothing, because the text was never too long.

## blindspot
`ru_06` — the check must not share the bug's blind spot, and this one almost
does. Four places the text can die:

1. the textarea it is copied **from**
2. `writeText` / `execCommand` inside the WebView
3. the Android clipboard IPC
4. **the app it is pasted into**

`readText()` measures 1–3 and is **completely blind to 4.** If Spck or the chat
box is the truncating layer, an AUTO run returns clean at 64000 and the user
still loses text — the gate certifying the exact failure it was built to find.

**So ASSISTED is not the degraded mode.** It is the only mode that measures the
whole chain, because a human pastes into the real destination. AUTO is a fast
approximation of three links out of four. Every report states which mode produced
it; a figure whose provenance is unstated is not usable.

## ladder
`1k → 2k → 4k → 8k → 16k → 32k → 64k`, three runs per rung, then a bisection to
±32.

The ladder tests 8000 itself and climbs past it — a ladder topping out at the
guess could only ever confirm the guess.

**Disagreement is the interesting result.** If three runs at one size do not
agree, the limit is not a cap: it is pressure, memory or focus dependent, and one
number would be a lie about a moving thing. Reported `UNSTABLE`, and **no cap is
applied.** Bisecting an unstable boundary converges on a number that was never
true twice.

## verdict
The cap is set to **90%** of the measured boundary, rounded down to a block.
Landing a page exactly on the limit means any header, timestamp or newline the
exporter adds pushes it over. The raw figure is kept beside it so the margin is
visible rather than baked in.

## gate
`scripts/check-clip-probe.mjs` — 18 PASS / 0 FAIL, 8/8 mutations. Node has no
clipboard, so it checks what a device run cannot: the arithmetic, and that the
two modes stay distinguishable.

## unverified
**Never run on the POCO.** It is the first thing this project has built that
*requires* the device to produce any number at all.
