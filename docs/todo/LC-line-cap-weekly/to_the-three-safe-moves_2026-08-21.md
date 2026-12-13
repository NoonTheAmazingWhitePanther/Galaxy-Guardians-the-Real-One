# THE THREE SAFE MOVES — desk-closable, in order

*section `LC · THE 400-LINE LAW HAS A GATE NOW (SYANIN 1.007)` · opened 2026-08-21 · nothing here is started before the one above it*

Safe here means one thing: **a gate can say it is done without a human
looking at a screen.** Anything that needs eyes is in the sibling file and is
not in this checkup.

- [ ] **1 · Fence the benchmark.** Add one canonical marker line to
  `js/debug/de_benchmark.js`, in the first 25 lines:
  `// @fence recreation, not refactor — the ladder is slated to be rebuilt whole`
  Its `@role` already carries that ruling as prose. Prose is not checkable;
  that is why the law had no gate for four artifacts. One line, one FAIL
  cleared, no code path touched. **Closes when `scripts/check-line-cap.mjs` prints
  FENCED for it instead of FAIL.**

- [ ] **2 · Split `ai_world`.** `js/debug/ai/ai_world.js` at 537 is the only
  unfenced breach in `js/`. Plan JSON to `scripts/plans/ai_world.plan.json`,
  executed by `scripts/split-file.mjs`, exactly as `ai_curve` was: five verb
  files into `js/debug/ai/world/`, descriptor barrel at the old path, so no
  import site moves and only `js/debug/ai/ai_shell.js` dispatches it.
  Correctness is carried by the splitter's six checks — coverage,
  byte-identity, parity, imports, unbound, parse — not by reading the diff.
  `_bandsRaw` travels with `cmd_bands` or it becomes a second producer,
  ru_08. **Closes when `scripts/check-line-cap.mjs` exits 0 and
  `scripts/check-free-names-ast.mjs` and `scripts/check-the-check.mjs` are clean in the same
  breath.**

- [ ] **3 · Constants out of `ai_prime`.** `js/debug/ai/ai_prime.js` is 387 —
  NEAR, not over. Lines 9 to 49 are forty lines of bare literals sitting
  where `js/debug/ai/ai_constants.js` and `js/debug/ai/ai_dynamics.js` belong. Extract with
  `scripts/gen-constants.mjs`; the file lands near 347 and drops out of NEAR.
  The constants refactor has **one member out of 498 files**; this is a
  second one bought at the price of a move that was already worth making.
  **Do not touch `_primeRow` in the same move** — it is 157 lines in one body
  and it is a separate change. **Closes when `scripts/check-constants-law.mjs` and
  `scripts/check-free-names-ast.mjs` are both clean, run together.**

**Order is load-bearing.** 1 is one line. 2 is the only thing standing
between `js/` and a green law. 3 is optional this week and mandatory the week
`ai_prime` shows up in NEAR a third time.

---

## verdict

*Filled at close, then rename this file so it ends in .done.md*
