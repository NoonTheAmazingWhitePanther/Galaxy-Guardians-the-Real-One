# ru_05 · Delivery

## Mid-session

- Changed code only: `js`, `json`, `html`, `css`.
- **Never a `.md` mid-session.** Docs are written once, at close.
- Never present `wi_code-index.md` or other large generated documents in chat.

## Bump is not close

**`bump-version.mjs` writes exactly one file: `js/core/co_version.js`.**

It does not write `VERSION.txt`. It does not regenerate the brain, the tree
or the index. It does not archive the outgoing readme — it only *warns* that
it could not. It is an atomic act on the ordinal and nothing else.

The trap, paid for in 1.009: `gen-tree` reads the version from `VERSION.txt`,
which bump did not touch. Run the tree straight after a bump and it stamps
itself with the **old** ordinal while every other file says the new one.
`gen-constellation` is what writes `VERSION.txt`, and it must run before
anything that reads it.

**Close is the whole sequence below. Bump is step 1 of it.**

## The zip

**"The zip" always means the entire platform** — every file, complete, all
updates applied. Never a changed-files-only bundle.

Before zipping, in this order:

| # | step | tool |
|---|---|---|
| 1 | bump the ordinal | `bump-version.mjs` |
| 2 | **`VERSION.txt`, `INDEX.md`, `index-repo.html`** | `gen-constellation.mjs` |
| 3 | session summary → `docs/summaries/` + its `su_index.md` line | hand |

**Step 3 has no "if".** Every session gets a summary, including a short one,
including one that only read. Steps 5 and 7 are conditional — the readme moves
on architecture change, rules move when they move. Step 3 never is. A session
with no summary is a session that did not happen, and the gap is unrecoverable
because the only person who could write it later is the one who has forgotten.

**The `su_index.md` line is half of step 3, not a courtesy.** A summary that
the index does not name is found only by someone already looking for it.

| 4 | todo updates | hand |
| 5 | readme, if it needs it | hand |
| 6 | a thought file → `docs/thoughts/` | hand |
| 7 | rules, if they moved | hand |
| 8 | the tree | `gen-tree.mjs --write` |
| 9 | regenerate `wi_code-index.md` | `gen-index.mjs --write` |
| 10 | **regenerate the brain — last of everything it indexes** | `gen-brain.mjs` |
| 11 | append the session line | `gen-ledger.mjs <ID>` |
| 12 | `ZIPSTAMP.txt` | hand |
| 13 | zip, excluding `node_modules/` and `.git/` | — |

All of it written at that moment, travelling inside the zip. Nothing pasted.

**Step 10 is late because it was once first.** The 1.003 brain was generated
before the release's own headline file existed, so `ui_bake.js` shipped in a
zip whose index did not know it. An index that ships one generation behind
its code is worse than no index, because it answers confidently.

## Why the ledger comes after the brain, and why that is not a contradiction

`gen-ledger` reads drift from `brain/bx_map.list`, so it needs the brain
already written. "Brain last" and "ledger needs brain" read like a deadlock.

They are not, because **`gen-brain` indexes `.js` and nothing else.**
`ax_ledger.list` is not `.js`, so appending it cannot stale the brain. Steps
11–13 write only files the brain never looks at.

**Run `gen-brain` exactly once.** Its drift line is a difference against the
last run — run it twice and the second run reports `0 changed, 0 new,
0 deleted` against itself, and the ledger records a session in which nothing
happened. That is what 1.009 did; its true drift was 25 changed.

If a step 3–9 file has to be rewritten after the brain has run, the brain is
run again **and the ledger drift is then wrong** — say so in the stamp rather
than letting the zeros stand.

## The session id is not invented

`ax_ledger.list` is append-only and its header says a session id may not
repeat. If the id is not known — because earlier sessions never appended, or
because it may already be spent in another member — **the ledger is left
alone and the stamp says so.** A gap in an append-only record is recoverable.
A wrong line in one is not.

## Where the documents live

`ru_07` splits the tree. At close that means:

| written to | goes to |
|---|---|
| `docs/rules/` | **WORK** — the laws are read while working |
| `docs/summaries/`, `docs/thoughts/`, `docs/wiki/`, `readme.md` | **DOCS** |

Paths are identical in both members, so a file written at the right address is
already correct — it is only in the wrong *checkout*. The stamp must list
every DOCS-bound file it carries, or the copy across is done from memory.

## The stamp

`ZIPSTAMP.txt` announces the version first, then what changed, then the gates
with their run counts, then **what is still unmeasured, in plain words.**

A stale reading stated is a fact. A stale reading unstated is a lie with a
timestamp on it.

## Version

Written by `scripts/bump-version.mjs`, never by hand. The serial may reset;
**the ordinal may never go backward.** That is what the era digit is for.

---

## The surfaces the close writes must be ASKED, not assumed

*Added 1.021, paid for by 1.020.*

1.020 shipped with `co_version.js` at serial 19, a `ZIPSTAMP` announcing 1.020,
a docs `VERSION.txt` that had been hand-edited, and a docs `INDEX.md` nine
artifacts stale. The full sequence above was run. Every gate was green.

**Nothing in the repository had ever read the repository's own version.**

`scripts/check-constellation.mjs` now does. It belongs to the close and it runs
**after step 2 and again after step 12**, because step 12 is hand-written and is
the surface most likely to lie:

    node scripts/check-constellation.mjs --repo <sibling>

Three things it knows that are worth stating in the law itself:

- **`gen-constellation` writes three files in one pass.** A `VERSION.txt` newer
  than its two siblings is not stale documentation — it is a receipt that the
  pass did not happen and the file arrived by hand.
- **`repo:` and the `<- you are here` marker come from one variable.** A file
  where they name different members cannot have come from the generator,
  whatever else it says.
- **It refuses a one-repo run without `--solo`.** Pairing is the failure the
  constellation exists to prevent and it takes two repos to see. A skipped
  pairing check must be a sentence someone typed.

### Step 1 cannot archive what it cannot see

`bump-version.mjs` runs in WORK; `readme.md` lives in DOCS under `ru_07`. It has
printed NOT ARCHIVED at every bump since 1.007 and the gap grew to **thirteen
missing readmes anyway.** A warning nobody acts on is a log line.

**Archive the outgoing `readme.md` in DOCS by hand, before step 1.** Until bump
learns to reach across, this is a step of the close and not a courtesy.
See `to_todo` V.2 and V.3.

## A gate must be REACHABLE before its result means anything

*Added 1.021.*

`check-prime-wired.mjs` opened an absolute path into a repo directory that had
been renamed. It threw ENOENT — it did not fail, it **crashed** — and a crash
inside a run of twenty gates reads as a broken environment rather than as a
finding, so it was skipped rather than fixed while still appearing on gate lists
with a PASS count from the last time it ran.

Eighteen of seventy-eight scripts hold such a path. `check-gate-paths.mjs` names
them and ships RED until they are repaired or archived.

**Every path in a script is derived from `import.meta.url`. A missing file is a
FAIL with a name, never a stack trace.** A version-stamped directory
(`../SuperHorsePirate-1_019-work/…`) counts as the same fault even when
relative: it names an artifact rather than a repo, and it rots at the next bump.
