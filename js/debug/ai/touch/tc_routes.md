# tc_routes.js

## file

The route recorder. Captures real pointer points during an opt-in window and divides the screen into
regions from what was actually touched — not a guessed grid.

## why

A grid is a guess. The obvious build divides the screen into a fixed N×N grid and calls each cell a
region — that tests the grid, not the device. A region nobody ever reaches for gets exercised anyway;
a corner where the case bezel eats every touch never gets flagged, because the grid didn't know to
look there.

So this records real routes first and divides second, from the points themselves (`ru_12`'s B —
density-based, not quadrant). A region is wherever a person actually touched, sized to the real
cluster. The region count is not fixed and cannot be: a session with three tap clusters produces three
regions, a session with one produces one.

## opt-in

`bindPointer` is the one door every real touch comes through, and it runs on every frame of every
session whether or not anyone is testing anything. This file does NOT hook that door permanently — it
attaches its own temporary listener only while a capture is open, and removes it the moment `stop()` is
called. `ru_01`: the instrument must not change the experiment. A permanent recorder on the hot input
path is exactly the always-on tax that rule forbids, paid by every person who never runs this probe.

## regions

Single-link clustering by distance, not k-means — k-means needs a k chosen in advance, and choosing k
is the grid guess wearing a different hat. A point joins the nearest existing cluster within
`MERGE_PX`; otherwise it starts one. The cluster count is an OUTPUT, never an input.

A cluster under `MIN_CLUSTER` is dropped, not reported — one stray tap is not a place a person
touches, and reporting it as tested would claim confidence the data doesn't support. Dropped points are
counted and returned, not silently discarded.

## bug found by its own gate

A comma-expression ternary used to push the first point of every new cluster twice —
`(joined || (clusters.push([p]), clusters[...])).push(p)`. A 2-point cluster read as 3 and cleared
`MIN_CLUSTER` by accident. `scripts/check-touch-probe.mjs` caught it on the centroid and drop-count
claims before it ever shipped.
