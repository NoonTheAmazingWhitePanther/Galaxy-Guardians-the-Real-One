# dr_faces.js

## file

THE FACE ORDER — one producer for which pages exist, what they are called, and
what number each one is.

Written 1.008.

## why

A FACE IS ONE VALUE. It was three booleans.

`_consoleMode`, `_statsMode`, `_guiEditMode` were mutually exclusive by
convention and by nothing else. Three booleans have eight states and four are
legal; the rest are unrepresentable in the UI and perfectly representable in
memory. Every reader guarded with a hand-copied chain of negations, and that
chain lived in a dozen files.

ADDING A FOURTH FACE MEANS FINDING AND EXTENDING EVERY COPY, and any one missed
reads the new page as the panel face — silently, green. That is ru_08 with a
deadline: the fourth face is what forced it.

The booleans survive as DERIVED READS on the router, so all twelve existing
readers keep working and cannot drift — a derived value has no second copy.
KNOBS HAS NO BOOLEAN, on purpose: a fourth flag would recreate exactly the
problem this file ends.

## order

PAGE NUMBERS LIVE IN ONE ARRAY. Reordering the pages is editing it. The previous
order was expressed as if/else chains spread across a droplist, a router and a
pad, and the three had already disagreed about which face was "the 3rd".

PANELS IS FACE 0 AND IS NOT A PAGE. It is what debug shows when no page is
chosen — the ground state, which is why the numbered pages start at 1.
