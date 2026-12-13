# sp_view.js

## file

The split view. Wraps the existing transcript log in a row container so a second, live-feed pane can
appear beside it. Starts as one full pane; nothing changes until toggled.

## why

"Start it as a full one" means the wrap must be invisible until toggled. `_log` is the same element it
always was — this does not replace it, subclass it, or change what writes to it. It is moved inside a
new row container that, with the side pane hidden, lays out identically to `_log` sitting directly in
`root`: one flex child, full width, full height. The split only becomes visible the moment `toggle()`
is called.

The feed is a separate element, never `_log` itself. `_log.textContent = ''` on CLS, and every existing
verb that writes through `_say`, all keep working unmodified — the feed pane has no reader anywhere else
in the console and cannot be accidentally cleared by a tool built before it existed.

## mount

Called once, lazily, the first time `split` is invoked — not at shell build time. A shell that never
opens this feature pays nothing beyond the one property check. `logEl` is re-parented, not cloned:
every existing reference to it throughout the console keeps pointing at the live element.

## feed

Appended, not rebuilt. A full re-render per completed test would scale with the queue length squared
over a long run — cheap for the four or five templates a normal session queues, and the kind of cost
that would only be found on the device, the exact class of bug `ru_01` exists to keep off this hot
path. One row in, no re-walk of what is already there.

## EYE class

The mount, the toggle, and whether the pane actually appears usable on a phone screen split roughly in
half are unmeasured. `scripts/check-split.mjs` proves the formatting only.
