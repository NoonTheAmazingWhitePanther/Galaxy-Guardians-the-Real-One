# fp_actions

## File

One table from an action string to the thing it does, and one table from an
action string to whether it is lit.

## Why two tables and not one

`litOf` is read by the painter every frame; `executeAction` is called once per
tap. Keeping them adjacent in one file is what stops a control from lighting
when it is off, or firing something other than what its glow promised.

`litOf` reads through to the owning module — `PulseAdapt.isOn`, `Red.spacing`,
`isAuto()` — rather than caching a local copy, so a state change made anywhere
else in the engine is reflected without the Piano being told.

## Mutual exclusion

The automations are exclusive. `adapt`, `m1` and the `red` family each disable
the other two before enabling themselves, and every preset disables `adapt` and
`m1` first, because a preset is a hand-authored pattern and an automation would
immediately overwrite it.

## ALL means the screen

`all` applies a fixed preset at the current **virtual** screen rate, not at 60.
Set the screen to 30 Hz and press ALL and you get every second key. This is the
one place where the two ladders meet, and it is the fastest way to see what a
given refresh rate costs.

## allOn

`PS.allOn` is recomputed whenever the pattern changes. The old code answered
"is everything on" with `pattern.every(Boolean)` evaluated inside the render
loop, once per button, per frame — up to 960 element reads per button.

## hz

Every key is pressable.

This was `if (isOverReal(v)) return;` — a silent refusal, with no feedback, on
the exact keys worth pressing. Over-panel is now a state you can enter and read,
not a state you are kept out of. The header shows ask-versus-real whenever they
differ.

`hzInf` is matched before the `hz` prefix branch, in both `isActive` and the tap
handler, or the generic branch would parse `Inf` as a rate.
