# ru_03 · Archive

**Nothing is ever deleted.**

## The rules

- Orphans, superseded files and pre-split originals move to `archive/`,
  dated, under a name that says what they were.
- A file being replaced is archived in the same commit that replaces it.
- **A move is not a deletion, and a rewrite is not a move.** Say which
  happened. A tool that reports archiving a file it skipped is worse than one
  that fails loudly.
- Pre-existing dead code found in passing is MENTIONED, not removed. Only
  orphans your own change created are yours to clean.

## Splitting

- Files over 400 lines get split. The barrel keeps the name; the folder takes
  the parts.
- **State lives in the filename.** `to_x.md` is open, `to_x.done.md` is
  closed. Closing is a rename.
- The filename is the index — a directory listing should be readable without
  opening anything.

## The role line

- **Every module carries `// @role:` as a plain line comment in its first
  eight lines.** The filename indexes the directory; the role line indexes
  the file. `split-file.mjs` writes one on every part it emits; a file
  written by hand owes one too.
- **The form is not decoration.** `gen-brain.mjs` reads `// @role:` only. A
  role written as ` * @role:` inside a JSDoc block is invisible to the
  reader it was written for — four files sat that way until 1.006.
- **A role comes from the module's own `.md` sibling, never from a skim of
  its code.** A role written from a skim is worse than no role: a missing
  one still asks a question.
- **One home.** If a role already exists somewhere unreachable, MOVE it —
  do not leave a second copy behind to drift.
- The count is self-recording: `gen-brain.mjs` prints
  `@role missing on N modules` every run. N is 0 as of 1.006; anything
  above 0 is a regression, not a backlog.
- **IDs survive the split.** Other documents cite `G.1` and `C.2`; a rename
  that drops the ID breaks every reference silently.
