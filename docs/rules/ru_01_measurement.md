# ru_01 · Measurement

**Every device is a different device.** A POCO C71 at 13fps and a desktop at
144 are not the same machine reporting different numbers — they are different
experiments. A figure is only true for the setup it came from, so setups get
recorded with figures, always.

## The rules

- **A green run is not a result.** State the consecutive-run count beside it.
  A gate that passed thirty times and fails one in sixty is a coin, and
  reporting it as green is the lie.
- **UNKNOWN is a first-class answer.** Preferred over a plausible number.
- **A gate that cannot fail proves nothing.** If it would pass on the broken
  version too, it is decoration.
- **The check must not share the bug.** A knob test that asserts the default
  passes identically on a knob that swallows every write.
- **The instrument must not change the experiment.** If a path only runs while
  the probe is on, every figure ever taken from it describes a build that does
  not ship. Grep each probe guard for work that is not itself measurement.
- **Index by particles, never by bodies.** `spawn N` draws random sizes, and
  that drift reads as an algorithmic knee that does not exist.
- **Node proves the code loads. The device proves what it costs.** Both are
  needed and neither substitutes.
- **Warm first.** A cold grid measures a different engine. A hot device
  resolves 9.5ms where a rested one resolves 1.4ms.
- **Read the floor at both ends.** A run that cannot detect its own drift
  cannot be trusted to report anything else.

## The failure this exists to prevent

Four separate times, correct code produced a number that meant the opposite of
what it said, with every gate green: a knob that swallowed writes, controllers
with no reader, exports nobody could retrieve, a version reset that inverted
time. **Nothing throws when a door is locked.** Ask what the number means to
someone not in the room.

**2026-08-10, the fifth time.** `SunGravMap.update()` had exactly one call site
in the repository and it sat behind `if (_probe)`. With MsProbe off — normal
play — the sun gravity map was never built, so every particle fell to exact
maths. Turning the instrument on changed which code path the physics ran, and
every gravity figure ever recorded described a configuration that only existed
while being measured.

Proved by running the archived tick against the split one: **the new code with
the probe off is bit-identical to the old code with the probe on.**
