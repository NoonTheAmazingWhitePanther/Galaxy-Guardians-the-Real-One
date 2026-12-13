# by_map.js

## file

The BYTE MAP. The legend a K1 or D1 string needs to be read by anything that is not this build.
Emitted once per fingerprint, owned by Noon, and self-measuring so its cost is a device figure and
never desk arithmetic.

## why

`by_codec` encodes a knob by its POSITION in the catalogue. That is small, and it is unreadable
anywhere else. `K1.4f.a3c1.2=1388.9b2e` carries a real measurement and there is no way on earth to
know that index 2 is `physicsTimeScale` unless you are holding this exact build.

So every export carrying an index-coded string is, off-device, a number with no name on it. The map
is the missing half. Emit it once, keep it, and every K1 and D1 ever made under that fingerprint
becomes readable — including the ones already in the archive.

T1 carries test names literally and a history row is JSON; both read fine off-device. **K1 and D1 are
the only opaque part of any export**, and nothing else needs a map.

ONE MAP PER FINGERPRINT, NOT ONE PER EXPORT. The fingerprint already exists and already refuses
foreign strings. Reusing it here means the map is emitted when the catalogue CHANGES and at no other
time, which is the only cadence that keeps it under a clipboard.

## no-defaults

The hole, named rather than filled. A sparse K1 carries only manual knobs, so the obvious next move
is to put every knob's DEFAULT in the map and let a reader reconstruct the rest. **There is no such
number.**

`ManualOverrides.get(key, autoValue)` returns the AUTO value when a knob is not manual, and the auto
value is whatever the governor computed at that instant. It is not a constant, it is not stored, and
it changes across the run. A column labelled "default" would be a plausible number that was never
true — the exact failure `by_codec`'s fingerprint refusal exists to prevent.

The map carries RANGE, STEP and MODE instead. Those say what a value MEANS and who was allowed to set
it. What the unset knobs were doing during the run is not recoverable from a K1 string, and the map
says so out loud.

## build

Refuses an EMPTY catalogue. `KnobList` harvests from the panel JSON at boot, so an empty result is a
map built before the panels loaded, or off a shell that could not fetch them. A map of zero knobs
would decode every string as a mismatch, so it declines rather than emitting one.

Tab separated, because a knob NAME contains spaces and a panel title contains spaces — a
space-separated map mis-parses on the third row. Tabs survive a clipboard; they do not survive a
re-wrap, which is what the checksum is for.

## preamble

The preamble is prose ON PURPOSE, and it is the only prose in the file. Everything `by_codec` emits
is deliberately not prose, because prose is what failed. But this artifact is read by something that
is NOT this build and has no other way to learn the grammar. Four lines of instruction is cheaper
than a reader guessing the column order.

## self-measure

It measures itself. The size depends on how many knobs the panels declare and how long their names
are, and neither is knowable from a desk. The artifact reports its own byte count and page count
against `Pages.cap`, on the device, every time it is built. Nothing here is estimated.

## cmd

    bytes map        print it, and report its own cost against the page cap
    bytes map own    arm it for → CLAUDE, which is how Noon comes to own it

A stale map cannot mis-read a new string — `decodeKnobs` declines to read it at all.
