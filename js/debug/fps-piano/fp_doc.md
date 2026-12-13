# fp_doc

## File

Presets, configuration, statistics and legend — everything below the sticky
board — drawn once from the cached control layout inside one clipped translate.

## One surface, one translate

The whole document is painted inside a single `clip` and a single
`translate(0, -docScrollY)`. Items are drawn from their `docX` / `docY`, never
from their screen-space `x` / `y`, because the translate has already applied the
scroll. Mixing the two subtracts it twice.

## Sections

`PRESETS • FIXED` and `PRESETS • UNFIXED` are full width. `CONFIGURATION`,
`STATISTICS` and `INFO` flow through the 3/2/1 column grid.

`CHECKUP (Hz)` is a horizontal strip: tap position maps across it to 1…60.

## The legend is the manual

Dark grey is a key you did not designate. Blue is drawn. Red is deferred — you
asked for it and the frame did not arrive in time.

The INFO panel now states that screen Hz is virtual and drives ALL, because that
is the one behaviour a reader cannot infer from the board.
