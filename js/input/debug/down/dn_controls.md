# dn_controls

## File

The panel interior. Six control types the panel hit-tests for itself, then the
body: the title bar drags, everything below it scrolls.

## Controls may decline

`controlsStage` returns false when the panel's own `handlePointerDown` returns
falsy. That is not a no-op — it means the press continues to `bodyStage`, which
will not match because the hit type is a control rather than `panel`, and the
loop moves to the next panel.

This is exactly the original behaviour and it is easy to lose in a refactor. A
control that declines a press must not swallow it.

## Title bar h

The title bar is 28 pixels. A minimized panel and a graph panel are treated as
all title bar, so they drag from anywhere.

Everything below that line scrolls instead, recording the panel, the start Y and
the current scroll offset for `id_move` to work from.
