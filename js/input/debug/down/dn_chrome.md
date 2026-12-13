# dn_chrome

## File

The title-bar verbs: minimize, pin, info, info-copy, font up and down, maximize,
edit, shrink, and section headers.

## Every one of these consumes

None of them start a gesture. They act on the press and take the event
exclusively. That uniformity is the reason they belong in one file — a stage
where every branch ends the same way is a lookup table, and it should look like
one.

## The minimize double

`minimize` arrives either as its own hit type or as a button whose control
config carries `__minimize__`. Both routes are handled in the first branch, so
the flag cannot be missed by a later branch claiming the button first.

## Edit opens satellites

The `edit` verb seeds `panel._lastResize` with the current size if it is absent,
then hands off to `dn_blobs`. The seed matters: the blobs compute a ratio from
`toW / fromW`, and without it the first resize would divide by nothing.
