# fp_const

## File

Every fixed number the Piano draws by, in one table. Nothing here imports and
nothing here decides — a layout change is a one-line edit in this file.

## The two rate ladders

`SIM_FPS` is the **simulation** ladder: 60, 90, 120, 180, 240, 360, 480, 720,
960. It controls how many temporal slots live inside each key.

`SCREEN_RATES` is the **presentation** ladder: 24, 30, 48, 60, 90, 120, 144,
240. It is the stepped knob, and it writes the virtual refresh rate. The slider
covers the continuous range `SCREEN_MIN` 15 to `SCREEN_MAX` 240, so the knob is
a set of shortcuts inside the slider's range rather than a separate control.

The two ladders are independent on purpose. Simulation rate is how finely you
can *describe* a second; screen rate is how many of those descriptions the
display can *show*.

## Geometry

`KEYS` is 60 and is a constant, not a derived value. One second of presentation
is always sixty keys regardless of what the display or the simulation is doing.
`KEY_LABEL` is built once at module load and holds exactly sixty strings.

The header is three stacked rows — `TITLE_ROW_H` 22, `HZ_ROW_H` 34,
`KNOB_ROW_H` 30 — summing to `TITLE_H` 86. `WIN_MIN_H` is 280 so the header can
never claim the whole window.

## Slop

`TAP_SLOP` 8 and `CHIP_SLOP` 5 are the distances a finger may travel before a
tap becomes a scroll. Chips are smaller targets and get the tighter number.
`PAINT_STEP` 3 is the interpolation stride when painting across keys.

## uncapped

Infinity, spelled as an integer.

The uncapped sentinel must survive `co_prefs-store`'s `JSON.stringify` round
trip, and JSON has no `Infinity` — it writes `null`, which comes back as a target
of 0 on the next boot and poisons every rate in the app permanently.

One million Hz is above any panel that exists or is being announced (480, 720,
1300), is a plain finite integer across JSON and structured clone alike for a
future worker or wasm boundary (ru_04), and resolves through
`Math.min(panel, target)` to exactly the panel every time.
