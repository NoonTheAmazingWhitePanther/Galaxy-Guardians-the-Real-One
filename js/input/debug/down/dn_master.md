# dn_master

## File

The panel's own chrome grips: the corner resize square, and the minimized master
slider with its bound knob.

## The grip is a fixed 36 pixels

Measured from the panel's bottom-right corner using the computed layout size,
not the stored size, so a panel whose content changed its dimensions still has
its grip where it is drawn.

## Six hit types, one dispatch

`minimize`, `pin` and `orientToggle` are verbs — they toggle, sync the aim
panels, and consume. `mixChannel` consumes and does nothing, which is how a
press inside the mix strip is swallowed without acting. `slider` and `knob` both
start drags.

The verbs are grouped ahead of the drags here where the original interleaved
them in an else-if chain. The types are mutually exclusive, so the order is free
and grouping by consequence reads better than grouping by discovery.

## The knob has four shapes

`knobDown` is the only genuinely intricate part of this file, and it is split
out for that reason. A knob is either a ratio knob, a variable-bound knob, or
neither, and each shape seeds a different set of baseline fields that `id_move`
later reads.

The ratio branch calls `captureRatioBaseline()` on the panel first, because the
drag is expressed relative to that baseline rather than to an absolute value.
