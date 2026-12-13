# ru_07 · Repositories

## One address space

A file's path is **identical** in whichever repository holds it.
`js/core/que-ops/qo_tick.js` in WORK and `js/core/que-ops/qo_tick.md` in DOCS
sit at the same address in two checkouts. Overlay every member and you get the
whole tree. Open one and you get the whole tree with everything that is not its
purpose absent.

**Nothing is renamed on the way out.** That is what makes the split reversible
and what keeps the 414 `// → name.md#file` pointer lines correct without a
single edit. They were always relative sibling references. They still are. What
changed is which checkout resolves them.

## The members

| repo | holds |
|---|---|
| **work** | runtime and gates — `index.html`, `styles.css`, `js/**.js`, `js/**.json`, `scripts/`, `tools/`, `brain/`, `docs/rules/` |
| **docs** | prose — `js/**.md` at their original addresses, `docs/` minus rules, `readme.md` |
| **brain** | search index, measurements, generators |
| **sandbox** | experiments that must not reach a published tier |
| **seasons** | time-bound content — holidays, events, special updates |
| **movie** | the screenplay. **PRIVATE.** Never public, never mirrored. |
| **series** | clip scripts, **generated** from `docs/thoughts` — regenerated, never edited |
| **youtube** | the channel, the publishing surface |

`docs/rules/` stays in WORK. The laws are read *while working*, they are 10 kB,
and a constitution you have to clone a second repo to consult is a constitution
that gets guessed at instead.

## One ordinal, and it belongs to the constellation

Every member carries the same ordinal in its own `VERSION.txt`. They bump
together or none of them do.

**The failure this prevents is not "which version is the docs repo".** It is a
WORK 1.007 sitting beside a DOCS 1.006 while *both look completely correct*.
Neither repo is wrong. The PAIR is wrong, and a pair has no owner unless
something declares one.

So: a member whose ordinal differs from its siblings is **UNPAIRED**, not
behind. Any result quoting both is **void** until they are bumped together.

## A gate result now names two commits

`ru_01` says a gate result belongs to the bytes it was run against. A gate
living in one repo and running against content in another is a statement about
a *pair*. Eight tools are in this position:

    gen-comment-split   gen-index      gen-todo-index   gen-todo-split
    gen-clip-scripts    gen-ledger     fix-todo-seams   find-orphans

Any gate line quoting one of these carries **both ordinals**, or it does not
mean what it says. Everything else runs standalone and needs no such note.

## Two doors, generated in one pass

Each repo root carries three generated files:

- `VERSION.txt` — the ordinal, plain text, readable by anything with no parser
- `index-repo.html` — **the human door.** What this repo is, what it is not.
- `INDEX.md` — **the AI door.** The same facts as a list.

**Why both.** A human opening a repository wants a page. A model opening a
repository wants a list, and pays real tokens for every angle bracket around it.
Serving one file to both means one of them is being charged for the other's
convenience.

They are generated **from the same source in the same pass** by
`gen-constellation.mjs`. That is the only thing keeping them from becoming two
truths. Neither is edited by hand. **If they ever disagree, the generator is the
bug** — not the files.

## A member may be declared before it exists

`brain`, `sandbox`, `seasons`, `series` and `youtube` are named here and have no
repository yet. That is allowed and it is honest: `gen-constellation --all`
prints them as *"declared members with no repo yet — named, not built"* rather
than silently listing seven when there are two.

A shape you have named is a shape you will fill. A shape you have named and
pretended is full is a lie with a directory listing.

## Movie must be born private

`.gitignore` currently says the engine is GPL-v3 and public, the screenplay is
not, and that one line is the only thing keeping it private — the right-to-left
flip inside the file is a joke, not a lock.

Today "not pushed" and "not public" are the same thing because there is one
remote. **Eight remotes means eight chances, and the failure is silent and
permanent.** If Movie becomes a repository it is created private, and it is
never mirrored into a member that is not.

## Series is a view, not a store

`gen-clip-scripts.mjs` argues its own case: *the document is a view of the repo,
not a copy of it* — a hand-written clip goes stale the day the law it quotes is
revised and nobody notices for a year.

Giving Series a repository must not turn generated clips into stored ones. It
holds output and is **regenerated, never edited**. Its command spans three
members: the generator in WORK, the thoughts in DOCS, the output in SERIES.

## What the split does not buy

Prose compresses at roughly 6:1. Moving 1,247 kB of `.md` out of WORK moved the
zip by almost nothing — WORK and DOCS came out within 7 kB of each other.

**The weight in WORK is `brain/` (1.6 MB, of which `_stale` alone is 1.1 MB) and
`scripts/`.** The DOCS split buys *context* — the working tree stops carrying
prose nobody is reading. The BRAIN split is the one that buys *bytes*. Do not
confuse the two, and do not quote the docs split as if it delivered the second.
