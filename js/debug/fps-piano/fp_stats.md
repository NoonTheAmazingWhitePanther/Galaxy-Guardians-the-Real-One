# fp_stats

## File

Classifies each of the sixty keys and assembles the numbers the STATISTICS panel
prints.

## Three states

- **unused** — no slot in the key is painted. Checked first, so automation can
  never turn an undesignated key red.
- **deferred** — painted, the pulse key is on, and `starvedAge` is inside
  `[0, TRAIL)` with `TRAIL` 12.
- **drawn** — painted and not starved.

## Percentages are against sixty, not against the screen

`drawnPct` and friends divide by `KEYS`, because the board is one second of
sixty presentation opportunities and that denominator does not move.

The old code divided by `screenHz`. That was harmless while the screen rate was
always the real 60, and would have become nonsense the moment the rate became
virtual — a 15 Hz virtual screen would have reported 400% drawn.

## Presented

`presented` is `min(drawn, screenHz)`: how many of the keys you designated the
display can actually show at the current virtual rate.

This is the number that makes the whole exercise legible. Paint thirty keys and
set the screen to 15 Hz and the Piano tells you that fifteen of your thirty
drawings will never reach a human eye.
