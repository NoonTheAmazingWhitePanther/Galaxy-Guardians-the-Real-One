# dn_selection

## File

The selection box: its action icons, its scale grip and its drag band, all read
from the bounding box the router computes.

## Order matters

Icons first, then the grip, then the band. The band is the largest target and
overlaps both of the others, so testing it earlier would make the icons and the
grip unreachable.

## Three gates before anything

The whole stage is skipped unless there is a selection, master is enabled, and
console mode is off. This is a single early return rather than a nested block,
which is what let the rest of the file flatten.

## What a hit starts

An icon fires a router action and starts no gesture — `block`, so other
listeners still see the press. The grip and the band both start drags and take
the press exclusively.

The grip records `d0` as the diagonal of the box with a 60-pixel floor, so
scaling from a nearly-collapsed selection cannot divide by something close to
zero.
