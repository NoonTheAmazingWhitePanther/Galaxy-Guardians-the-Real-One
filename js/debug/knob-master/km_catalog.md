# km_catalog.js

## file

THE MASTER CATALOG — every knob in the engine, once, joined to its
documentation. NOTHING IS DECLARED HERE.

Written 1.008.

## harvest

THE HARVEST LAW, INHERITED. `ma_knob-list.js` reads knobs out of the same panel
JSON that `PanelLoader` reads, so a knob has one declaration and the panel is it.

BUT THE PANELS ARE NOT THE WHOLE TABLE. `gv_knobs.js` carries 185 knobs; the 37
manifests surface fewer. A knob with no panel row is live, tunable and invisible
— and those are the ones this page was asked for. So the catalog is a UNION with
the roles declared: `KnobList` contributes the spec, `KNOBS` contributes
membership. Present in both, the spec comes from `KnobList`.

## derive

A knob nothing surfaces has no declared range. Guessing one would be a second
producer of a spec, so this derives the weakest honest thing — the default's own
shape — and marks it `derived`, so a thumb knows it is tuning against a guess.

## read

LIVE VALUE, NEVER CACHED. A cached knob value is wrong the first time anything
else writes it, and everything else writes knobs: the governor, a recipe, a
profile, the AI console.
