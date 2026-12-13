# The copy held by a gate
written 2026-08-12 · 1.013

There is a rule in this project that a signature has one producer, never two
copies. It was learned expensively, in a rebake storm, and it is right.

Today I made two copies on purpose.

Four stylesheets lived inside JS template literals. To move them into `css/`
without changing what ships, the bytes had to exist in both places at once —
the file, which is now where they are edited, and the literal, which is still
what the browser gets. For a stretch of one session that was exactly the thing
the rule forbids.

What made it survivable was not care. Care is what everyone brings to the
duplication that later drifts. What made it survivable was that the duplication
was **declared and held**: a gate that re-lifts each literal, compares it to the
file, and fails if they disagree — and, importantly, fails if it can no longer
find the literal at all. A pattern that stops matching returns a red line
naming the file, not a skip.

That is the distinction I want to keep. The rule is not *never have two copies*.
Two copies appear constantly and unavoidably in the middle of any move. The rule
is **never have two copies that nothing checks**. An unheld copy is a bet that
nobody will edit the wrong one, and that bet is lost on a timescale of weeks by
people who were being careful.

The corollary is about how long the state may last. A held duplicate is a
scaffold, and scaffolds come down. `check-css-extracted` should not be a
permanent fixture of this repo — it is a gate whose success condition is its own
retirement, when the four literals stop being written by hand at all. Until
then, it earns its run time by making a forbidden state into a merely temporary
one.

The other thing today taught, smaller and sharper: I opened by asserting ten
files held literal CSS. The grep had matched inline `style` attributes inside
HTML strings. The real number was four. Nobody would have caught it — the six
extra files would have been created empty, stamped, and carried forever by every
generator in the repo, and in a year someone would have found them and assumed
they meant something.

The fix was one command. The reason it happened at all is that I quoted a count
before looking at what produced it, which is the same failure as quoting a
reading without its conditions, and this project has now paid for that three
times.
