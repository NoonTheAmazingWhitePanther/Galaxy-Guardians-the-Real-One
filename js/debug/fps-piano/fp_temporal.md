# fp_temporal

## File

Sixty keys always, and the slots inside them. This file owns `PS.pattern` and
both directions of its traffic with `RenderPulse`.

## Keys against slots

`buildOffsets(simFps)` cuts the chosen simulation rate into sixty-one boundaries
with `offsets[i] = floor(i × simFps / 60)`. A higher simulation rate therefore
adds slots **inside** each key; it never adds keys.

At 60 each key holds one slot. At 960 each key holds sixteen. The key is what
the eye sees and what the pulse consumes; the slot is what the finger paints and
what the pattern stores.

## Resampling

`rebuildTemporal(..., preserve = true)` resamples the old pattern across the new
slot count by centre-sampling, so changing the simulation rate keeps the shape
you painted rather than clearing it.

## Majority vote

`applyPatternToPulse()` writes each key out to `RenderPulse` by majority: the key
goes on when at least half its slots are painted, `on × 2 >= slotCount`.

This is the rule that makes fine painting safe. Touching one slot of a sixteen
slot key expresses intent without flipping the key, and the board shows the
distinction — the slot lights, the key border does not change.

## Which direction wins

`syncFromPulse()` reads the other way, filling every slot of a key from that
key's pulse state, and it **discards the painted pattern**. It therefore runs
only when the pulse mask genuinely moved underneath the Piano, or when the
pattern length no longer matches the simulation rate.

A virtual refresh change is explicitly *not* one of those conditions. See
`fp_piano.md#file` for the guard.

## Presets

Fixed presets paint every `n`th key where `n = round(60 / target)` — exact
`60 / N` relationships with no decimal rate.

Unfixed presets accumulate: add the wanted rate once per key, paint whenever the
accumulator reaches sixty, subtract sixty, continue. This keeps the complete
one-second beat for rates that do not divide sixty.
