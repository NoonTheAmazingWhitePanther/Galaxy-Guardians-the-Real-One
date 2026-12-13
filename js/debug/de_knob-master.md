# de_knob-master.js

## file

THE BARREL for `js/debug/knob-master/`. Opens page 2, wires the gestures, owns
the two toggle buttons.

Written 1.008. **Never run on the POCO.** Every geometric number in this folder is
a desk guess until a thumb has been on it.

THIS BARREL DOES NOT MERGE. The parts stay separate objects — `KnobCatalog.list()`
and `KnobSelect.list()` are different calls and were always meant to be. A first
version copied `co_ms-probe.js`'s duplicate-member throw into this file; that
throw is right there because that barrel assembles onto ONE object, and wrong
here because these never share a namespace. It threw at boot on a collision that
does not exist. `check-widget-ids.mjs` caught it. ru_06 — a check copied from a
file with a different shape answers a question nobody asked here.

## keys

Real keys and virtual stickies feed the same two flags and neither reads the
other. Bound only while the page is open, and the `blur` handler is not
optional: a window that loses focus mid-hold never delivers the keyup, so shift
stays true forever and the next plain tap adds instead of replacing — with no
visible cause and no way to clear it.

## report

`report()` answers without opening anything. `orphans` is the number that
matters: knobs that are live and that no panel in the engine surfaces.
