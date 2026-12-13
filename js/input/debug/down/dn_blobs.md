# dn_blobs

## File

The three satellites the `edit` verb opens around a panel.

## Scale

Reads `_lastResize` and forms a width ratio and a height ratio. When
`keepTuningRatio` is set the two are combined as a geometric mean, otherwise the
width ratio wins alone. The result multiplies the existing content scale and is
clamped to 0.4…2.5, so repeated presses cannot walk a panel's contents to
nothing or to illegibility.

## Ratio

A pure toggle on `keepTuningRatio`, with its lit state read live from the panel
rather than cached, so the glyph cannot disagree with the flag.

## Reset

Returns content scale to 1 and clears the user size override — the minimized
pair or the normal pair depending on the panel's current state. Clearing the
wrong pair is why a reset can appear to do nothing on a minimized panel.
