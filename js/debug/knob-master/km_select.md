# km_select.js

## file

THE SELECTION MODEL — one list, four gestures, and a thumb guard. Owns no
drawing and no hit testing.

Written 1.008.

## why

THE THUMB GUARD IS THE POINT. On a POCO a knob row is a few millimetres tall and
a thumb is not. A single tap that selects means a scroll starting slightly wrong
changes a live engine value, and the person finds out by watching the simulation
change. `requireDouble` makes selection cost a deliberate second tap.

It is a toggle and not a constant because a mouse does not have this problem.
Default ON: the cost of a wrong tap is a changed engine, the cost of an extra
tap is an extra tap.

CTRL ALONE IS INERT ON PURPOSE. Everywhere else ctrl-click means toggle, and a
toggle is the one gesture where a mis-read modifier does the exact opposite with
no way to tell from the result. Add and remove are separate keys so neither can
be the other's failure.

## guard

A MODIFIED TAP SKIPS THE GUARD. Holding shift is already the deliberate act the
second tap exists to demand; requiring both turns multi-select into four taps
per row. 320ms, wider than a desktop default, because thumbs are slow. That
number and `km_input`'s 10px slop were chosen together and must not be tuned
apart.
