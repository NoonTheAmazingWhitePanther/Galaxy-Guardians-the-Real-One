# SuperHorsePirate — WORK repo

This is the runtime and the gates. It is one of a set of repositories that
share ONE address space: a file's path is identical in whichever repo holds
it. Overlay them all and you get the original tree; open one and you get the
tree with everything that is not its purpose absent.

## What lives here

- `index.html`, `styles.css`, `js/**.js`, `js/**.json` — what the browser loads
- `scripts/`, `tools/` — the gates and generators
- `brain/` — the search index
- `docs/rules/` — the laws, kept here because they are read WHILE working
- `ZIPSTAMP.txt`, `tree.txt`, `CLAUDE.md`

## What does NOT live here

- `js/**.md` — the 414 sibling notes. Same paths, DOCS repo.
- `docs/` everything but `rules/` — DOCS repo.
- `readme.md` — DOCS repo.

## The pointer lines are not broken

Every split `.js` opens with `// -> name.md#file`. That target is a sibling
at the identical path IN THE DOCS REPO. The pointer was always relative and
still is; what changed is which checkout resolves it. Read it raw, on demand,
only when the prose is actually wanted. That is the whole point of the split.

## Tools that need the DOCS repo checked out beside this one

  gen-comment-split.mjs   reads and writes js/**.md
  gen-index.mjs           writes docs/wiki/wi_code-index.md
  gen-todo-index.mjs      reads docs/todo/
  gen-todo-split.mjs      reads docs/todo/
  gen-clip-scripts.mjs    reads docs/thoughts/
  gen-ledger.mjs          writes into docs/
  fix-todo-seams.mjs      reads docs/todo/
  find-orphans.mjs        reads .md

Everything else runs standalone. Verified green here with no docs present:
ESM parse 418/418, check-boot-graph 6/6, check-free-names-ast 418 files 0
free names, check-carry 241 PASS 0 FAIL, split-ledger exit 0, gen-brain
drift 0.

## A gate result now names TWO commits

The law says a gate result belongs to the bytes it was run against. A gate
in this repo run against prose in another is a statement about a PAIR. Any
gate line quoting a docs-dependent tool must carry both ids or it does not
mean what it says.
