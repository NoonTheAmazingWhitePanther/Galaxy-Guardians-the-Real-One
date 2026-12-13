# pt_springs

## File

One pass per body over its springs, in either the structure-of-arrays path or
the object path.

## Two paths, one behaviour

`springSoA` chooses between reading spring constants from the typed arrays in
`pt_view` and reading them from the spring objects themselves. The object path
lazily caches `wA`, `wB`, `breakAt2` and `rest2` onto each spring the first time
it sees it, which is the same precomputation the view does eagerly.

Both paths must produce identical forces. They are kept adjacent in one file for
that reason.

## springFastLen

The exact solve needs a square root: `s = stiff × (len − rest) × dt / len`. The
fast solve avoids it with `s = stiff × dt × (d² − rest²) / (d² + rest²)`, which
agrees near the rest length and softens further out.

The square root is computed **once** per spring in the exact path. Writing the
expression as a ternary reads more cleanly and calls `Math.sqrt` twice, which is
a real cost in the innermost loop of the engine. The explicit `if` is
deliberate.

## Counters

`springsDue` counts every spring considered; `springsSolved` counts those that
survived to contribute a force. The gap between them is breakage.
