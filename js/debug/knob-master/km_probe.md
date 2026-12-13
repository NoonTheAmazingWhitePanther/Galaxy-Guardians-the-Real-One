# km_probe.js

## file

PER-KNOB MS PROBE — the badge that stops saying ON and starts saying what it
costs.

Written 1.008. **17 of 185 knobs are mapped. The other 168 report a dash.**

## why

A KNOB IS A VALUE. VALUES DO NOT TAKE TIME. What takes time is the work the
value governs, and this file cannot know what that is — it can only read what
MsProbe has already recorded under a label.

So the toggle instruments nothing. It subscribes to a label that already exists.
A knob with no mapped label reports an em dash and MUST NOT report 0.00: zero is
a measurement and this is the absence of one.

THIS IS THE ru_06 SHAPE. If this file wrapped the knob's own setter to time it,
every reading would be the cost of writing a number — microseconds, identical
for every knob, and completely convincing.

## ru_01

Reading is free; MsProbe recorded the entry whether or not this page is open.
Nothing here may call `MsProbe.wrap` or `MsProbe.call` — that would add a real
cost to a real frame in order to draw a number about it.

## labels

Deliberately partial. A guessed mapping produces a confident wrong number, which
is worse than a dash. Rows are added when someone has confirmed ON A DEVICE that
the label covers the work the knob governs. **That is device work and it is the
open debt of this file.**

## read

Four states, visually distinct: off draws nothing, on-with-no-data draws a dash,
sub-10ms two decimals, above 10ms one — trailing digits at that scale are noise
dressed as precision.
