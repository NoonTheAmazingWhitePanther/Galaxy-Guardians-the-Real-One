# archive/scripts — RETIRED, NOT DELETED (ru_03)

## check-maprule-surface.mjs — R.9, ruled at SYANIN 1.000

**It was never a gate.** It opened `/tmp/orig_maprule_src.js` — a scratch file
that existed on one machine on one day and was never committed — and rewrote
imports to `/home/claude/gg/js/…`, an absolute path belonging to no machine in
this project. It could not have run anywhere since the day it was written.

It proved the `ma_map-rule.js` split changed no surface. **That proof was true
once and is not repeatable**, because its input was never kept. A one-off that
finished its job.

It sat in `scripts/` for four artifacts throwing ENOENT. A crash reads as a
broken environment, so nobody read far enough to notice the gate was not a gate.

Moved here rather than deleted. If the comparison is ever wanted again, the
pre-split original must be committed first — that is the actual lesson, and it
is the same lesson `check-dropped-imports` is currently teaching about the lost
`2026-08-02_presplit` tree.
