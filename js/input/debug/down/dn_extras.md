# dn_extras

## File

The selection panel's own controls — eye, fit, the direction toggles and its
drag handle. Consulted only for the panel whose id is `selection`.

## The fall-through

`hitTest` returns a string or nothing. `eye` and `fit` are verbs. Anything else
truthy that is not `drag` is a direction toggle. `drag` starts the shared panel
drag.

A falsy result returns false and the panel continues into the ordinary chain —
the resize grip, the master slider, then its own hit test. The selection panel
is a normal panel that happens to have extra controls layered on top, not a
special case that bypasses the rest.
