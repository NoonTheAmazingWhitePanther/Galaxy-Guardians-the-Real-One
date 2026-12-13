# pt_gravity

## File

Four paths to a force, and the counters that report which one ran.

## The sun, twice

Every particle first takes sun gravity from either the sampled map or exact
maths. `SunGravMap` holds the analytic near ring and factors G, sun mass,
gravity multiplier and particle mass out to apply time, so a mass change costs
no rebuild. Inside the near ring the map declines and the exact branch runs.

## Then one of three

**Grid** — `GravityField` is active and has a sample here. Adds the field
contribution and gathers near bodies individually.

**Ghost far** — the ghost simulation only. `prepGhostFar` precomputes, per body,
one summed far-field vector plus a list of near bodies to handle exactly. This
turns per-particle all-pairs into per-body all-pairs.

**Legacy** — the fallback: every particle against every body.

## prepGhostFar is O(N²) and now visible

It compares every body against every other body, and it runs at `sub === 0` of
every ghost tick. It is the largest single item in the prologue phase.

It was previously inside no measurement bracket at all — it sat above the line
where the old code took its first timestamp. It now falls inside
`physics.tick.prologue`.

## The counters are the whole point

Eight of them: five path counts and three check counts. They are what tell you
whether an optimisation is being taken or silently bypassed. A gravity change
that does not move these numbers did not do what it claimed.
