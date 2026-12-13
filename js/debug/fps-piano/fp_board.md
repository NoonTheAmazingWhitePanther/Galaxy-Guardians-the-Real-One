# fp_board

## File

The sixty keys and the simulation-rate strip above them. Sticky: the board never
participates in the document scroll, so the thing you are reasoning about stays
on screen while you scroll to the control that changes it.

## The simulation strip lives here

Nine chips — 60 through 960 — sit in the board's own header rather than in the
window header.

This is a move from the previous layout and it is deliberate. The window header
now owns *presentation* rate, and the board owns *simulation* rate. Putting each
strip next to the thing it changes means the board header reads as a sentence:
sixty screen frames, at this many slots each.

## Drawn live, every frame

There is no baked layer and no cached bitmap. The board's contents move every
frame — the animation phase, the starvation state, the beat counter — so a cache
keyed on anything that moves would repaint every frame anyway, and a cache keyed
on anything that does not would show a stale picture.

## Per-key painting

Each key draws in four passes: the glow underlay for painted keys, the dark
body, the state border, then the animated slots. The glow is drawn *under* the
body so it reads as an edge rather than a wash.

Within a key the active slot is chosen from the 1000ms phase, offset per key by
one sixtieth of a second so the sixty keys sweep as a wave. Slots already passed
hold a dim 0.16; slots ahead are invisible.

## Clipping

Everything is clipped to the board rectangle, so neither the cells nor their
shadow blur can cross the section border on a narrow screen.
