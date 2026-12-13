# WHAT IT IS — the weekly line-cap checkup

*section `LC · THE 400-LINE LAW HAS A GATE NOW (SYANIN 1.007)` · opened 2026-08-21 · written at the desk, never on the device*

**One command, sub-second, no runtime, no canvas, no device.**

    node scripts/check-line-cap.mjs

That is the whole checkup. It is weekly and not per-session because a file
does not cross 400 lines in an afternoon — `js/debug/ai/ai_world.js` took an era to get
to 537 and nobody noticed, which is the exact failure a weekly cadence
catches and a per-session one only nags about.

**Green means:** zero FAIL rows. Not zero rows — OVER, NEAR, FENCED and WIDE
all print on a clean run on purpose.

**Read the NEAR band, not just the FAIL band.** NEAR is the only part of this
report that is predictive. A file that appears in NEAR two weeks running is
the next FAIL, and it is far cheaper to split at 360 than at 540.

**Evidence class: GATE.** Every row in this folder is closed by
`scripts/check-line-cap.mjs` reporting it clean, at the desk, today. Nothing
here waits on the POCO. That is the entire selection criterion for what got
into this folder and what did not.

**Category note:** stamped `doc` because the H.6 set is
`bug|perf|fidelity|gui|doc|idea` and none of them means *structure*. The
category is wrong and the set is what is wrong, not this stamp.

---

## verdict

*Filled at close, then rename this file so it ends in .done.md*
