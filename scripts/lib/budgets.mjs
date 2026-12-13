// scripts/lib/budgets.mjs — ONE PRODUCER OF "HOW BIG MAY THIS FILE BE".
//
// ═══ WHY THIS WAS EXTRACTED ═══════════════════════════════════════════════
//
// Two gates each carried a ceiling for CLAUDE.md.
//
//   check-budget.mjs       BUDGET['CLAUDE.md'] = 1800
//   check-boot-tokens.mjs  const CEILING       = 1200
//
// Neither knew about the other. CLAUDE.md at 1,415 tokens was simultaneously
// legal and illegal, and had been for as long as both files existed — one gate
// green, one gate red, on the same file, for the same reason, with no way for
// a reader to tell which number was the real rule.
//
// ru_08, ONE PRODUCER PER VALUE. A budget is a value. Two copies of it agree on
// the day they are written and disagree the first time somebody tunes one — and
// here they never even agreed on the day they were written.
//
// THIS FILE PICKS NO NUMBERS. Every figure below is the one that was already
// declared in check-budget.mjs, moved unchanged. What it removes is the ability
// for a second file to hold a different one. Change a ceiling here and every
// gate that enforces it changes with it, which is the only arrangement in which
// "the budget" is a thing that can be said to exist.

export const BASELINE = 70956;
export const CEILING = Math.floor(BASELINE / 2);   // 35,478

// budget, and WHY that number
export const BUDGET = {
  'readme1st.md':        [1700, 'the boot file: stamp, carry, open, ledger. The ledger is capped on BOTH axes now — 12 ordinals deep and 9 rows wide. The span alone was not a cap: one busy ordinal wrote 22 rows and 836 tok, all of them legal, and carried this file to 2,471'],
  'bx_router.md':        [1100, 'routing and closed eras. Hand-written, so it must stay small enough to restamp by hand'],
  'CLAUDE.md':           [1800, 'the rules themselves. The one file that must never be cut to fit a budget'],
  'todo_claude.md':      [1400, 'the carry line plus the ordered list. Argument belongs in docs/todo, not here'],
  'bx_map.list':         [1800, 'prefix -> shard -> folder. This is what makes segmented reading possible; it pays for itself'],
  'bx_files.list':      [14500, 'SPINE ONLY. Role text moved to ondemand/bx_ro_<pre>.list — 29,410 tok of the cut'],
  'tree.txt':             [500, 'ROUTER ONLY. The tree is sharded under tree/, one file per branch — 416 tok measured, 1,366 before. The old 1,200 was unmeetable by any header trim: 128 folder rows are 1,186 tok on their own, and the file obeyed its FOLDERS-ONLY law the whole time. Shards are on-demand, so they carry no boot budget; check-tree.mjs holds the router and the shards to each other'],
  'readme_claude.md':    [7800, 'architecture the rules do not cover. Version-annotated history belongs in summaries'],
  'ru_12_two_answers.md':[1200, 'how to answer a rule question'],
  'ru_negative.md':      [2900, 'what each rule costs. One entry per rule; the entries only ever grow more specific'],
};

