# km_page.js

## file

THE KNOB MASTER PAGE — every knob, its title, its badge, its pin. Owns layout
and paint, owns no state.

Written 1.008. **Every number in this file is a desk guess.** Row 30px, header 22,
pin column 26, badge 46. The POCO decides all four.

## why

A page, not a panel. It owns ONLY knobs and the words about them. Everything a
panel does that is not a knob was left out: the reason this page was asked for
is that 185 knobs across 37 panels cannot be seen, and adding anything else to
the one surface that shows them all starts the same problem again.

## layout

LAYOUT AND HIT TESTING ARE THE SAME PASS. Two passes that agree today disagree
the first time one learns about a new row kind, and the symptom is a tap landing
on the row above. ru_08 — geometry is a value like any other.

## desc

The description follows the thumb but never leaves the screen, and is drawn
ABOVE the touch point: a tooltip under a held thumb is a tooltip nobody can
read.

An UNSURFACED knob is drawn in the orphan colour. It is live, tunable, and
nothing else in the engine will ever show it. Those rows are the reason this
page exists; they are not an error state and must not be styled as one.
