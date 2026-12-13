# fp_header

## File

Three sticky rows: identity, the virtual refresh slider with its AUTO latch, and
the stepped Hz knob. None of it scrolls.

## Row 1 — identity

`FPS PIANO`, the slot count and the timing note on the left. On the right, the
rate readout and the `Δ beatsMissed` line.

The rate readout names its own source. `60 Hz REAL` means AUTO and the number
came from measurement; `30 Hz VIRTUAL` means a manual override is live. A number
that does not say where it came from is the thing that made the old header
misleading.

## Row 2 — the slider

`[AUTO] [────────●────────] [ 60Hz ]`

The AUTO latch turns green when the rate is measured rather than set. The track
fills to the current position, tinted green under AUTO and blue under manual, so
the colour tells you whether dragging will change anything before you drag. The
range ends are printed under the track.

Dragging anywhere on the track jumps the handle there and leaves AUTO in the
same motion. There is no separate "enable manual" step.

## Row 3 — the knob

Eight stepped chips: 24, 30, 48, 60, 90, 120, 144, 240. These are the rates
worth comparing — film, broadcast, the two cinema doubles, the desktop
standards, the phone high-refresh tiers. A chip lights only when manual is live
*and* the value matches, so AUTO at a measured 60 does not light the `60` chip.

The knob and the slider write the same knob and read the same value. They are
two grips on one control, not two controls.

## Clipping

The header is clipped to the window's rounded rectangle and drawn inside a
translate whose origin is the window. That is what keeps the controls and their
hitboxes glued together instead of painting at canvas origin.

## overpanel

Dimmed means above the panel, not dead.

These keys were drawn at 0.30 alpha and were unpressable. They are pressable now,
so the dimming has to stop reading as disabled — it marks a key the glass is not
expected to satisfy, which is information, not a barrier. Active state still wins
over the dimming.

## rate-readout

Both numbers when they differ.

With the panel clamp gone the knob can hold 120 while the glass delivers 90, and
`120 Hz VIRTUAL` alone would be a true statement about the knob and a false
impression of the frame. It reads `120>90 VIRTUAL` instead.

Uncapped reports the glass, not the sentinel: `90 Hz ∞ UNCAPPED`. Printing
`1000000` would be true about the knob and useless about the frame.
