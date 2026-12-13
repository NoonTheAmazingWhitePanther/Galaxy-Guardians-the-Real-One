# ru_04 · Wasm — the gears question

**Wasm is production-only.** Not forbidden, not yet.

## Why vanilla is the development wheel

The engine is a teaching instrument as much as a simulator. In plain
JavaScript the gears are visible: you can read where a frame goes, put a probe
anywhere, and change a ratio without a toolchain. Compile it early and the
thing being taught disappears into a binary, on a project whose entire premise
is that a $100 phone with no build step is enough.

There is also a hard constraint: this is built in a mobile editor. **No build
step, no dependencies at runtime.** A Wasm stage means a machine that can
compile, and that machine is not here yet.

## When it comes

Named candidates, in order:

1. **Grid** — the particle-mesh weight map. Inverse-square, uniform, hot every
   frame, and measured at 3.06 µs/particle with no algorithmic knee. Exactly
   the shape that rewards compilation.
2. **Maps** — the lattice writers under the Singular Map Rule. Same argument.

Nothing else is a candidate until those two are measured compiled against
vanilla, on a real device, with the run count stated.

**Get the gears right first.** A wheel that turns correctly can be made faster.
A fast wheel with the wrong ratio is just wrong sooner.
