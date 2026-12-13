# pt_planes

## File

A body on a plane other than zero is trying to rejoin the main plane. It may
only do so when it would not immediately overlap something already there.

## Three delays, one force

`PLANE_MERGE_GRACE` is the wait before the first attempt. `PLANE_MERGE_RETRY` is
the wait between failed attempts. `PLANE_MERGE_FORCE` is the attempt count past
which the merge happens whether it is clear or not.

Without the force count a body in a crowded region would retry forever and stay
visibly on the wrong plane. With it, the merge is guaranteed to terminate at the
cost of one possible overlap that the collision solver then resolves.

## Soft window

On merging, `mergeSoft` is set and counts down. It marks the body as recently
merged so other systems can treat the overlap leniently while it settles.

## O(N²)

Every off-plane body against every on-plane body. Bounded by the number of
off-plane bodies, which is usually small, but it is a nested sweep and it now
has its own bracket, `physics.tick.merge`.
