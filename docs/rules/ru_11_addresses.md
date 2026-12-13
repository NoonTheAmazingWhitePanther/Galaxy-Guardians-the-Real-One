# ru_11 · Addresses

**An identifier that keys persisted user data is not a name. It is an address.**

Read before renaming any `id`, `key`, or string constant that appears in
`localStorage`, a saved file, an export, or a clipboard payload.

## The law

Renaming an address does not move what lives there. It orphans it.

The old data stays under the old string, unreachable and undeleted. The new
string resolves to nothing, so the code takes the empty path — which is usually
"generate a default" — and the user is handed a fresh, plausible, working
surface where their own work used to be. **Nothing errors. Nothing is logged.
Every gate stays green.**

That is worse than a crash. A crash is a finding.

## What paid for it

*Added 1.002, era 3.*

The context system gave eight contexts one Default each. Symmetry wanted the
Defaults spelled alike: `debug-default`, `painting-default`, `global-default`.

Layout books are keyed by page id — `gg-gui-layouts-v1:P` is an object whose
keys are exactly those strings. Renaming `painting` would have left the arranged
painting page sitting in storage under a key nothing reads, and
`layoutFor('painting-default')` would have found nothing, called
`_defaultLayout`, and drawn the factory arrangement.

The user opens a page they built and finds it tidy and wrong.

Five contexts therefore **adopted the page they already had** as their Default,
and new ids were minted only where no existing page could serve. Zero renames.

## The rule in practice

- Before renaming, ask what reads that string **from storage**, not what reads
  it from code. The compiler sees code. It cannot see last week's cache.
- A rename that must happen is a **migration**: read the old key, write the new,
  archive the old under `ru_03`. Never a find-and-replace.
- Symmetry is not a reason. Neither is spelling, nor a tidier table.
- New addresses are cheap. Renamed ones are not. When in doubt, add.

## The gate clause

**A gate that derives the id list from the table it checks will agree with any
rename that table makes.**

`check-page-contexts.mjs` therefore carries `KNOWN_1_001` — the twelve page ids
that existed at the previous close, **written out by hand**. It is not generated
and must not be. It is the only thing in the repository that remembers what the
addresses used to be.

At every close, the list gains the ids added since, by hand, deliberately.

## Where this touches the others

- **ru_03** — an orphaned key is a deletion that was never declared.
- **ru_06** — a check derived from the thing it checks shares its blind spot.
  The hand-written list is the outside witness.
- **ru_08** — one producer per signature. Two copies of an address table can
  disagree, and the one that loses is the user's saved work.
