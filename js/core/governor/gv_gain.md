# gv_gain.js

## file

The gain tree. A master is a MULTIPLIER over a group, neutral at 1, applied when a knob is READ and
never written into it. Master Volume scales the panel masters; a panel master scales its knobs.
Ratios survive because nothing is ever baked.

## why

The ruling: a master is not a position setter and not a step offset. It is a desk fader — turn it and
everything under it rises together keeping the ratios between its members, and it may push them PAST
their declared max. ×2 means twice, not "clamped to the top of the slider".

Three reasons gain is never written into a knob, each silent:

1. **The base is destroyed.** After `value = value × 2` there is no record of what the person set, so
   ×2 then ×0.5 is not a return trip — it is two lossy operations that land near where you started.
2. **Ratios drift.** Every bake rounds to the knob's step. A section swept up and down a few times
   has silently rewritten the relationships the master exists to preserve.
3. **`isManual` floods.** A write marks a knob manual, so one master turn marks the whole section
   touched: `km_page` stops dimming defaults, and `encodeKnobs()` — sparse ON PURPOSE, carrying only
   hand-set knobs — starts carrying 26 entries for one finger movement, swelling every K1 string and
   every byte map exported afterwards.

Neutral is 1 and neutral is a no-op. With every master at 1 this file changes nothing about any
reading, which is what lets it exist on the hot path at all (`ru_01` — the instrument must not change
the experiment).

## membership

Membership is SUPPLIED, not discovered. This file lives in core; the panel grouping lives in the
debug catalogue, and core importing debug would close a cycle and make the engine depend on a surface
it must run without. Whoever knows the groups registers them — see `km_master.md#build`. Until
something does, there are no groups, every gain is neutral, and the read path is inert, which is the
correct state for a build that never opens the master page.

## refold

The tree is three deep, but resolving a tree per read on the frame path is not acceptable on a Pi
(`ru_04`). It is folded into ONE flat map, key → total multiplier, refolded only when a master MOVES
— a thumb event, not a frame event. When nothing is off neutral the map is empty, `_active` is false,
and the read path is a single boolean test.

Two faults this shape replaces, both found by the master harness and neither by a gate:

1. **The root was skipped as a group and applied as a blanket.** The first version did
   `if (id === MASTER) continue;` then multiplied every other group by the root gain. The numbers were
   right for a knob inside a group, and the root's OWN member list was never read — a declaration that
   existed in the data and did nothing, which is worse than an absent one because it reads as wired.
2. **A solo knob fell out of the tree.** A section of one has no generated master, so it is registered
   as a direct member of the root — it IS its own master. The blanket only reached knobs THROUGH a
   group, so Master Volume moved twenty sections and silently left five knobs where they were.

The root is now an ordinary group whose parent is null and the walk multiplies every step including
it. One rule, no special case.

A SYNTHETIC member is not written to the factor map. The test is the NAMESPACE, not "is this a
group": a real knob may HEAD a sub-group and still be a knob, so it is a group id and must still take
its parent's gain. The first version skipped any member that was also a group id, which left the head
of every sub-group as the one member its section master did not move. Generated masters live under
`@` precisely so they can be told apart by address (`km_master.md#why`).

## define

One producer per group. Re-defining a group REPLACES its key list rather than merging: a merge would
let a stale membership from an earlier build survive a rename and quietly keep scaling a knob nobody
thinks is in the group.

## set

The only writer of a gain, and it writes no knob. A master at exactly neutral is DELETED rather than
stored as 1, so "is anything off neutral" stays a question about the map's size and not a scan of its
values.

## apply

The read. Two things it deliberately does NOT do:

- **It does not clamp.** The ruling is that a master may push a knob past its usual range. Clamping
  would silently turn ×2 into ×1.4 for whichever members sat near their ceiling — exactly the
  ratio-breaking the master exists to avoid. Consumers expecting `0..1` will receive more than 1.
- **It does not lift a zero.** `0 × anything` is 0, so a knob at zero stays at zero while its
  neighbours double. That is correct desk behaviour — a muted channel is not un-muted by the group
  fader — and it is stated because on this engine a 0 frequently means OFF, so a section master will
  leave every off knob behind. A feature only for as long as somebody knows about it.

## gate

`scripts/check-gain.mjs` — 24 claims, 6 mutations, all firing. It IMPORTS and RUNS this module rather
than reading it as text (`ru_06`), and its localStorage shim is a real store, not a stub that swallows
writes, or every persistence claim would pass vacuously.
