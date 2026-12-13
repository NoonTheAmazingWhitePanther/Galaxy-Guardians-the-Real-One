# gv_promote.js

## file

`promote()` — a folder's constants become knob addresses without becoming second copies.

Written 1.003 for the constants/dynamics refactor. **Node-verified only; never run on the POCO.**

## promote

`promote(dir, mod, names)` installs a knob entry per name whose default is the declaration in the
folder's `_constants.js`, and returns a live view. The value is **declared once**. This does not
copy it — `ru_08`.

`dyn_<NAME>` is an **address**, not a variable. It goes into panel JSON, `ExportConfig` payloads,
saved profiles and localStorage, so renaming the prefix would orphan every one of them with no
error and every gate green — `ru_11`, the same shape as the six modules bound by panels and
registered by nobody.

Collision throws at boot. Two folders promoting one name is two producers claiming one address,
and a silent win is indistinguishable from working until a device shows a number nobody set.

## read

Not every constant is a knob. Scalars enter the knob table; arrays and shape literals get an
address and no slider, because a slider on an array is a slider on nothing. The getter falls back
to the declaration so a read of a non-tunable is the value and never `undefined`.

**Promotion is not obedience.** After this runs a value is readable and settable. It does not
change what a read site reads — a site sees the literal until it is changed to read `dyn.NAME`,
and that change is per-site, funded by a device measurement. The physics path runs 4× a frame and
a getter there is not free.

## promoted

`promoted()` returns every key and the folder that owns it. The audit the gate reads, and the
answer to "who owns `dyn_X`" without grepping 78 folders.
