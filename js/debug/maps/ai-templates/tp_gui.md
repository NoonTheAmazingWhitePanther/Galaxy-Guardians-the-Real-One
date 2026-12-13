# tp_gui.js

## file

Test templates for the GUI section. Three: `tp-gui-cost`, `tp-knob-wiring`, `tp-orientation`.

## why

The GUI is the instrument, and `ru_01` says the instrument must not change the experiment. These
templates measure what the debug surface itself costs — a panel open during a measurement is part of
the measurement, and a reading taken with the console up is a reading of the console.

`tp-knob-wiring` is the one that catches a knob wired to nothing: a control that moves and changes no
value looks identical to a control whose effect is below the noise floor, and only a deliberate sweep
tells them apart.

## manual

Stamped by the barrel — `ma_ai-templates.md#manual`.
