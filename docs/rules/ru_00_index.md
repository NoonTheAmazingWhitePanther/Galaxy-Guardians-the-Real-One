# docs/rules — read on demand, never at boot

`CLAUDE.md` is the whole boot contract. These are the long forms, opened only
when the work touches them.

| file | when to open it |
|---|---|
| `ru_01_measurement.md` | before reporting any number |
| `ru_02_energy.md` | anything that draws, paints or wakes silicon |
| `ru_03_archive.md` | deleting, moving, or splitting files |
| `ru_04_wasm.md` | the gears question — what may be compiled, and when |
| `ru_05_delivery.md` | zips, docs, what may be handed over mid-session |
| `ru_06_profiles.md` | PRIME / COMPARE / LAB, and the MAN lock |
| `ru_07_repositories.md` | the constellation — which repo holds what, and the one ordinal across all of them |
| `ru_08_bake.md` | frame counts, atlas sizes, animation clocks — before changing any of them |
| `ru_09_siblings.md` | reading any `.js` past its `@role` line — intent lives in the `.md` |
| `ru_10_stylesheets.md` | touching `css/` or `styles.css` — the baseline hash and the one-link rule |
| `ru_11_addresses.md` | **renaming any id, key or constant that keys persisted data** |
| `ru_13_file-thinking.md` | rewriting a file that already works — which thinking wrote it, and what promotes it |

**1.021 added two clauses to `ru_05`** — the close must ASK its own generated
surfaces (`check-constellation.mjs`, after step 2 and again after step 12), and
every path in a script is derived from `import.meta.url` so a gate fails rather
than crashes (`check-gate-paths.mjs`, red at 18 of 78 files).

**The reset, 2026-08-06.** The previous rule surface was 111 kB across eight
files — `nr_03_shape.md` alone was 36 kB. Boot read roughly 4,400 tokens of
rules before looking at any code. It was all true and most of it was history.

The whole set now boots at ~830 tokens. Nothing was deleted:
`archive/2026/2026-08-06_rules-preReset/`.

**Keep it that way.** A rule that needs a case study to be understood belongs
here, not in `CLAUDE.md`.
- `ru_10_stylesheets.md` — styles.css is an output; css/ is the source. The
  baseline hash, the one-link rule, and the scaffold clause for held duplicates

**1.002 added `ru_11`.** An identifier that keys persisted user data is an
address, not a name. Renaming one orphans what lives there, the empty path
generates a default, and the user is handed a working surface where their own
work used to be — no error, no log, every gate green. Paid for by the context
system, which wanted to spell eight Defaults alike and would have thrown away
the arranged Painting page to do it.

- **[ru_12 — Two Answers](ru_12_two_answers.md)** — every rule-touching proposal is delivered as TWO named solutions: the best one if no rule existed, and the best one that satisfies every rule. Then which rule separates them, what each costs, and a recommendation. Noon rules. Stops a rule being relitigated from scratch every time it blocks something.
- **[ru_13 — File Thinking](ru_13_file-thinking.md)** — every `.js` declares WHICH THINKING wrote it, separately from which version shipped it. Line 1 is an address, written once. A 22-bar meter counts recorded passes that changed the ANGLE, not the arrangement; a bar costs a written reason in the `.md` sibling, and the header and the sibling must agree. Full makes a file eligible, and promotion is a CLONE, NEVER A MERGE. Also names the three classes — REFACTOR, RETHINK, RECREATE — and forbids splitting a file scheduled for recreation.
- **[ru_negative — The Shadow Rules](ru_negative.md)** — every rule above, inverted. What it forbids, what it costs to keep, what it cost when it was broken, and whether the bet still holds. Forbids nothing. It exists so the price of a rule can be QUOTED rather than rediscovered in an argument.
